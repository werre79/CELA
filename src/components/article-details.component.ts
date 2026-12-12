import { Component, OnInit, signal, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { from, map, switchMap, tap } from 'rxjs';
import { Location, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DataService } from '../services/data.service';

@Component({
  selector: 'app-article-details',
  imports: [RouterLink, DatePipe],
  template: `
    <div class="min-h-screen bg-[#0c0a09] pt-32 pb-24 relative isolate overflow-hidden font-sans">

      <!-- Background Elements -->
      <div class="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[150px] -z-10 pointer-events-none"></div>
      <div class="absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px] -z-10 pointer-events-none"></div>

      @if (isLoading()) {
        <div class="flex justify-center items-center h-64 relative z-10">
          <div class="relative w-16 h-16">
            <div class="absolute inset-0 rounded-full border-t-2 border-primary animate-spin"></div>
            <div class="absolute inset-2 rounded-full border-r-2 border-accent animate-spin [animation-direction:reverse]"></div>
          </div>
        </div>
      }

      @if (!isLoading() && article()) {
        <article class="max-w-5xl mx-auto px-6 md:px-12 relative z-10 animate-fade-in">

          <!-- TOP Navigation -->
          <button (click)="goBack()" class="flex items-center gap-2 text-stone-400 hover:text-white transition-colors mb-12 group">
             <span class="material-icons-round text-sm group-hover:-translate-x-1 transition-transform">arrow_back</span>
             <span class="uppercase tracking-widest text-xs font-bold">Назад</span>
          </button>

          <div class="flex flex-col items-center">

            <!-- HEADER -->
            <header class="w-full mb-12">
               <div class="flex flex-wrap items-center gap-4 mb-6">
                  <span class="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-bold uppercase tracking-widest text-primary-glow">
                    {{ type() === 'news' ? 'Новина' : article().category || 'Публікація' }}
                  </span>
                  <span class="text-stone-500 text-sm flex items-center gap-2">
                    <span class="material-icons-round text-sm">calendar_today</span>
                    {{ (article().date || article().createdAt) | date:'d MMMM y' }}
                  </span>
               </div>

               <h1 class="text-4xl md:text-6xl font-serif text-white font-bold drop-shadow-2xl leading-tight">
                  {{ article().title }}
               </h1>

               @if (currentUser()) {
                 <div class="mt-6 flex justify-center w-full">
                   <a [routerLink]="[type() === 'news' ? '/admin/edit-news' : '/admin/edit-publication', article().$id]" class="inline-flex items-center gap-2 px-6 py-2 bg-stone-800 hover:bg-stone-700 text-white font-bold rounded-xl transition-all shadow-lg hover:-translate-y-1">
                     <span class="material-icons-round text-sm">edit</span> Редагувати
                   </a>
                 </div>
               }
            </header>

            <!-- Main Image -->
            @if (article().image) {
              <div class="glass-panel rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-black/40 backdrop-blur-xl relative group w-full mb-12">
                <div class="relative w-full aspect-video md:aspect-[21/9] bg-[#0c0a09] flex items-center justify-center select-none">
                  <img [src]="article().image" [alt]="article().title" class="max-w-full max-h-full object-contain drop-shadow-2xl">
                </div>
              </div>
            }

            <!-- Main Text Panel (Full Width) -->
            <div class="glass-panel p-8 md:p-16 rounded-3xl border border-white/5 bg-stone-900/30 w-full">
               @if (article().desc) {
                 <p class="text-xl md:text-2xl text-stone-200 leading-relaxed font-light border-l-4 border-accent pl-8 whitespace-pre-line">{{ article().desc }}</p>
               }

               @if (article().link) {
                 <div class="mt-12">
                    <a [href]="article().link" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-3 px-8 py-4 bg-primary hover:bg-primary-glow text-white font-bold rounded-xl transition-all shadow-lg hover:-translate-y-1">
                      <span class="material-icons-round">link</span> Читати в оригіналі / Переглянути звіт
                    </a>
                 </div>
               }
            </div>

          </div>
        </article>
      }

      @if (!isLoading() && !article()) {
        <div class="text-center py-32 px-4 relative z-10">
            <span class="material-icons-round text-6xl text-stone-600 mb-6">search_off</span>
            <h2 class="text-2xl font-serif text-white mb-4">Статтю не знайдено</h2>
            <a routerLink="/publications" class="text-accent hover:text-accent-glow underline underline-offset-4">Повернутися до новин</a>
        </div>
      }
    </div>
  `
})
export class ArticleDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private data = inject(DataService);
  private location = inject(Location);

  article = signal<any>(null);
  isLoading = signal(true);
  type = signal<'news' | 'publication'>('news');
  currentUser = signal<{email: string} | null>(null);

  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.data.getCurrentUser().then(user => this.currentUser.set(user));

    const path = this.route.snapshot.url[0]?.path;
    this.type.set(path === 'news' ? 'news' : 'publication');

    // Підписка, а не snapshot: при переході між двома статтями Angular перевикористовує компонент.
    // switchMap скасовує попередній запит, щоб повільна відповідь не перезаписала нову статтю.
    this.route.paramMap
      .pipe(
        map(params => params.get('id')),
        tap(() => {
          this.isLoading.set(true);
          this.article.set(null);
        }),
        switchMap(id => from(this.fetch(id))),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(data => {
        this.article.set(data);
        this.isLoading.set(false);
      });
  }

  private fetch(id: string | null): Promise<any | null> {
    if (!id) return Promise.resolve(null);
    return this.type() === 'news' ? this.data.getNewsById(id) : this.data.getPublicationById(id);
  }

  goBack() {
    this.location.back();
  }
}
