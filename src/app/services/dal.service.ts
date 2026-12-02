import { inject, Injectable, Injector, runInInjectionContext } from '@angular/core';
import { collection, collectionData, Firestore } from '@angular/fire/firestore';
import { concat, from, map, Observable, of, shareReplay, switchMap, tap, catchError, filter, timeout } from 'rxjs';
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

  private mikvehList$?: Observable<IMikveh[]>;

  constructor() {}

  getMikvehList(): Observable<IMikveh[]> {
    if (!this.mikvehList$) {
      const live$ = runInInjectionContext(this.injector, () =>
        collectionData(collection(this.afs, 'mikvehs'), { idField: 'id' }) as Observable<IMikveh[]>
      ).pipe(
        timeout({ first: 2500 }),
        catchError(() => from(this.fetchPublicMikvehs())),
        tap(rows => { void this.cache.ready.then(() => this.cache.storeMikvehResults(rows)).catch(() => {}); }),
      );
      const cached$ = from(this.cache.ready.then(() => this.cache.getMikvehResults())).pipe(
        timeout(500),
        map(rows => Array.isArray(rows) ? rows : []),
        catchError(() => of([] as IMikveh[])),
      );
      // Keep one shared list across openings; show the last saved list while
      // Firestore connects instead of rebuilding the subscription each time.
      this.mikvehList$ = concat(cached$.pipe(filter(rows => rows.length > 0)), live$).pipe(shareReplay({ bufferSize: 1, refCount: false }));
    }
    return this.mikvehList$;
  };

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
