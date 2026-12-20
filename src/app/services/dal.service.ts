import { inject, Injectable, Injector, runInInjectionContext, signal } from '@angular/core';
import { collection, collectionData, Firestore, onSnapshot } from '@angular/fire/firestore';
import {
  catchError, concat, concatMap, defer, EMPTY, filter, from, Observable, of,
  share, ReplaySubject, tap, throwError, timeout,
} from 'rxjs';
import { IMikveh } from '../interfaces/mikveh.interface';
import { query, limit, startAfter, getDocs } from '@angular/fire/firestore';
import { environment } from '../../environments/environment';
import { firestoreFields } from '../utils/firestore-public-list';
import { CacheService } from './cache.service';

@Injectable({
  providedIn: 'root',
})
export class DalService {
  afs = inject(Firestore);
  private readonly injector = inject(Injector);
  cache = inject(CacheService);

  readonly showingSaved = signal(false);
  readonly saveFailed = signal(false);
  private latest: IMikveh[] = [];

  // Re-read on a new subscription after a retry or connectivity change.
  private readonly mikvehList$ = defer(() => {
    const saved$ = defer(async () => {
      if (this.latest.length) return this.latest;
      await this.cache.ready;
      return this.cache.getMikvehResults();
    }).pipe(
      filter(rows => Array.isArray(rows) && rows.length > 0),
      tap(rows => {
        this.latest = rows;
        this.showingSaved.set(true);
      }),
      catchError(() => EMPTY),
    );

    const updates$ = defer(() => {
      if (!navigator.onLine) return this.latest.length ? EMPTY : throwError(() => new Error('Offline'));
      return this.serverDirectory().pipe(
        timeout({ first: 2500 }),
        catchError(() => from(this.fetchPublicMikvehs())),
        concatMap(async rows => {
          if (!rows.length) throw new Error('Empty directory');
          this.latest = rows;
          try {
            await this.cache.ready;
            await this.cache.storeMikvehResults(rows);
            this.saveFailed.set(false);
          } catch {
            this.saveFailed.set(true);
          }
          return rows;
        }),
        tap(() => this.showingSaved.set(false)),
        catchError(error => {
          if (!this.latest.length) return throwError(() => error);
          this.showingSaved.set(true);
          return of(this.latest);
        }),
      );
    });
    return concat(saved$, updates$);
  }).pipe(share({ connector: () => new ReplaySubject<IMikveh[]>(1) }));

  getMikvehList(): Observable<IMikveh[]> {
    return this.mikvehList$;
  }

  private serverDirectory(): Observable<IMikveh[]> {
    return new Observable(subscriber => runInInjectionContext(this.injector, () =>
      onSnapshot(collection(this.afs, 'mikvehs'), { includeMetadataChanges: true }, snapshot => {
        // Firestore may initially emit a partial or empty local snapshot offline.
        if (snapshot.metadata.fromCache || snapshot.empty) return;
        subscriber.next(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as IMikveh)));
      }, error => subscriber.error(error))
    ));
  }

  private async fetchPublicMikvehs(): Promise<IMikveh[]> {
    const rows: IMikveh[] = [];
    let pageToken = '';
    do {
      const url = new URL(`https://firestore.googleapis.com/v1/projects/${environment.firebase.projectId}/databases/(default)/documents/mikvehs`);
      url.searchParams.set('pageSize', '1000');
      if (pageToken) url.searchParams.set('pageToken', pageToken);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch(url.toString(), { signal: controller.signal });
        if (!response.ok) throw new Error('Mikveh directory is unavailable');
        const page = await response.json();
        for (const document of page.documents ?? []) {
          rows.push({ ...firestoreFields(document.fields ?? {}), id: document.name.split('/').pop() } as IMikveh);
        }
        pageToken = page.nextPageToken ?? '';
      } finally {
        clearTimeout(timer);
      }
    } while (pageToken);
    return rows;
  }

  // This method is used to get a paginated list of mikvehs from Firestore
  // It uses the query() method to get the first page of mikvehs
  // If there are more mikvehs in the collection, it uses the startAfter() method
  // to get the next page of mikvehs
  // The method returns an array of IMikveh objects

  async getPaginatedMikvehList(pageSize: number, pageNumber: number) {
    const mikvehsRef = collection(this.afs, 'mikvehs'); // Get a reference to the mikvehs collection
    const offset = (pageNumber - 1) * pageSize; // Calculate the offset for the query to get the correct page of mikvehs from Firestore
    const firstPageQuery = query(mikvehsRef, startAfter(1), limit(pageSize)); // Create a query to get the first page of mikvehs
    const mikvehs = collectionData(firstPageQuery, {
      idField: 'id',
    }) as Observable<IMikveh[]>;

    const firstPageSnapshot = await getDocs(firstPageQuery); // Get the first page of mikvehs from Firestore
    let lastVisible = firstPageSnapshot.docs[offset - 1]; // Get the last visible document from the first page of mikvehs

    if (lastVisible) {
      const paginatedQuery = query(
        mikvehsRef,
        startAfter(lastVisible),
        limit(pageSize)
      );
      const paginatedSnapshot = await getDocs(paginatedQuery);
      return paginatedSnapshot.docs.map((doc) => doc.data() as IMikveh);
    } else {
      return firstPageSnapshot.docs.map((doc) => doc.data() as IMikveh);
    }
  }
}
