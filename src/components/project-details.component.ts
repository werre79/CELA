import { Component, OnInit, inject, signal, computed, SecurityContext, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { from, map, switchMap, tap } from 'rxjs';
import { Location } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DataService } from '../services/data.service';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-project-details',
  imports: [RouterModule],
  template: `
    <div class="min-h-screen bg-[#1c1917] relative">
      
      <!-- FIXED BACKGROUND LAYER (Handles overflow for blobs) -->
      <div class="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div class="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] bg-accent/15 rounded-full blur-[120px] mix-blend-screen"></div>
          <div class="absolute bottom-[-10%] left-[-10%] w-[800px] h-[800px] bg-accent/10 rounded-full blur-[120px] mix-blend-screen"></div>
          <div class="absolute top-[20%] left-[20%] w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px] mix-blend-screen animate-float"></div>
      </div>

      @if (isLoading()) {
        <div class="flex flex-col justify-center items-center h-screen gap-4 relative z-10">
          <div class="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
          <span class="text-accent/80 font-serif tracking-widest text-sm uppercase">Завантаження...</span>
        </div>
      }

      @if (!isLoading() && project()) {
        <!-- ARTICLE: Increased width to 95% for "100% layout" feel -->
        <article class="w-[95%] max-w-[1800px] mx-auto pt-24 pb-20 px-4 sm:px-6 relative z-10 animate-fade-in">
          
          <!-- Navigation -->
          <nav class="flex items-center justify-between mb-8">
            <a routerLink="/" fragment="projects" class="inline-flex items-center text-stone-400 hover:text-white transition-colors group">
              <span class="material-icons-round mr-2 text-2xl group-hover:-translate-x-1 transition-transform">arrow_back</span>
              <span class="uppercase tracking-widest text-sm font-bold">Усі проєкти</span>
            </a>
          </nav>

          <!-- MAIN LAYOUT: Single Vertical Column (Everything Full Width) -->
          <div class="w-full flex flex-col gap-16 md:gap-24">
            
            <!-- TOP SECTION: Header + Gallery + Text -->
            <div class="w-full flex flex-col gap-10">
              
              <!-- Header -->
              <header class="text-left">
                 <span class="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest bg-accent/20 text-accent border border-accent/20 shadow-[0_0_15px_rgba(217,119,54,0.2)] mb-4 inline-block">
                    {{ project().type === 'donor' ? 'Донорський проєкт' : 'Pro Bono' }}
                 </span>
                 <h1 class="text-4xl md:text-5xl lg:text-7xl font-serif text-white drop-shadow-2xl leading-tight">
                    {{ project().title }}
                 </h1>
                 @if (currentUser()) {
                   <div class="mt-6 flex justify-center w-full">
                     <a [routerLink]="['/admin/edit-project', project().$id]" class="inline-flex items-center gap-2 px-6 py-2 bg-stone-800 hover:bg-stone-700 text-white font-bold rounded-xl transition-all shadow-lg hover:-translate-y-1">
                       <span class="material-icons-round text-sm">edit</span> Редагувати
                     </a>
                   </div>
                 }
              </header>

              <!-- HERO GALLERY CAROUSEL (Full Width) -->
              @if (allImages().length) {
              <div class="glass-panel rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-black/40 backdrop-blur-xl relative group w-full">
                
                <!-- Main Display Area -->
                <div class="relative w-full aspect-video md:aspect-[21/9] bg-[#0c0a09] flex items-center justify-center select-none">
                  
                  <!-- Current Image -->
                  <img [src]="currentImage()" [alt]="project().title" class="max-w-full max-h-full object-contain drop-shadow-2xl">

                  <!-- Navigation -->
                  @if (allImages().length > 1) {
                  <button (click)="prevImage()" class="absolute left-4 w-14 h-14 rounded-full bg-white/5 hover:bg-white/20 border border-white/10 backdrop-blur-md flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 shadow-lg z-20">
                    <span class="material-icons-round text-3xl">chevron_left</span>
                  </button>
                  <button (click)="nextImage()" class="absolute right-4 w-14 h-14 rounded-full bg-white/5 hover:bg-white/20 border border-white/10 backdrop-blur-md flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 shadow-lg z-20">
                    <span class="material-icons-round text-3xl">chevron_right</span>
                  </button>
                  }
                </div>

                <!-- Thumbnail Strip -->
                @if (allImages().length > 1) {
                  <div class="py-6 px-4 bg-[#151210] border-t border-white/5 overflow-x-auto">
                     <div class="flex gap-4 min-w-max px-4 mx-auto">
                        @for (img of allImages(); track img; let i = $index) {
                           <button (click)="setImage(i)" 
                                   class="relative w-24 h-16 md:w-32 md:h-20 rounded-lg overflow-hidden transition-all duration-300 border-2"
                                   [class.border-accent]="i === activeIndex()"
                                   [class.shadow-[0_0_20px_rgba(217,119,54,0.4)]]="i === activeIndex()"
                                   [class.opacity-40]="i !== activeIndex()"
                                   [class.hover:opacity-80]="i !== activeIndex()"
                                   [class.border-transparent]="i !== activeIndex()">
                              <img [src]="img" class="w-full h-full object-cover">
                           </button>
                        }
                     </div>
                  </div>
                }
              </div>
              }

              <!-- Main Text Panel (Full Width) -->
              <div class="glass-panel p-8 md:p-16 rounded-3xl border border-white/5 bg-stone-900/30">
                @if (project().desc) {
                  <p class="text-xl md:text-3xl text-stone-200 leading-relaxed font-light border-l-4 border-accent pl-10 italic max-w-5xl"
                     [class.mb-16]="sanitizedDetails">
                    {{ project().desc }}
                  </p>
                }

                @if (sanitizedDetails) {
                  <div class="prose prose-xl md:prose-2xl prose-invert max-w-none text-stone-300 leading-loose prose-headings:font-serif prose-headings:text-white prose-a:text-accent prose-strong:text-white prose-li:marker:text-accent">
                    <div [innerHTML]="sanitizedDetails"></div>
                  </div>
                }
              </div>
            
            </div>

          </div>
        </article>
      }

      @if (!isLoading() && !project()) {
        <div class="text-center py-32 px-4 relative z-10">
            <span class="material-icons-round text-6xl text-stone-600 mb-6">search_off</span>
            <h2 class="text-2xl font-serif text-white mb-4">Проєкт не знайдено</h2>
            <a routerLink="/" class="text-accent hover:text-accent-glow underline underline-offset-4">Повернутися на головну</a>
        </div>
      }
    </div>
  `
})
export class ProjectDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private data = inject(DataService);
  private location = inject(Location);
  private sanitizer = inject(DomSanitizer);

  project = signal<any>(null);
  isLoading = signal(true);
  sanitizedDetails: string = '';
  currentUser = signal<{email: string} | null>(null);

  // Gallery Logic
  activeIndex = signal(0);

  // Computed list of ALL images (Main + Gallery)
  allImages = computed(() => {
    const proj = this.project();
    if (!proj) return [];

    // Use Set to prevent duplicates if Main Image is also in Gallery
    const uniqueImgs = new Set<string>();

    if (proj.image) uniqueImgs.add(proj.image);

    if (proj.gallery && Array.isArray(proj.gallery)) {
      proj.gallery.forEach((img: string) => uniqueImgs.add(img));
    }

    return Array.from(uniqueImgs);
  });

  currentImage = computed(() => {
    const images = this.allImages();
    if (images.length === 0) return '';
    return images[this.activeIndex()];
  });

  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.data.getCurrentUser().then(user => this.currentUser.set(user));

    // Підписка, а не snapshot: при переході між двома проєктами Angular перевикористовує компонент.
    // switchMap скасовує попередній запит, щоб повільна відповідь не перезаписала новий проєкт.
    this.route.paramMap
      .pipe(
        map(params => params.get('id')),
        tap(() => {
          this.isLoading.set(true);
          this.project.set(null);
          this.activeIndex.set(0);
        }),
        switchMap(id => from(id ? this.data.resolveProject(id) : Promise.resolve(null))
          .pipe(map(data => ({ id, data })))),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(({ id, data }) => {
        if (data) {
          this.setProject(data);
          if (data.slug && data.slug !== id) {
            this.location.replaceState(`/project/${data.slug}`);
          }
        }
        this.isLoading.set(false);
      });
  }

  private setProject(data: any) {
    this.project.set(data);
    const details: string = data.details || '';
    if (!details) {
      this.sanitizedDetails = '';
    } else if (details.includes('<') && details.includes('>')) {
      this.sanitizedDetails = this.sanitizer.sanitize(SecurityContext.HTML, details) ?? '';
    } else {
      const htmlArr = details.split('\n').filter((p: string) => p.trim() !== '').map((p: string) => `<p>${p}</p>`).join('');
      this.sanitizedDetails = this.sanitizer.sanitize(SecurityContext.HTML, htmlArr) ?? '';
    }
  }

  // --- Carousel Methods ---
  prevImage() {
    const total = this.allImages().length;
    if (total <= 1) return;
    this.activeIndex.update(i => (i - 1 + total) % total);
  }

  nextImage() {
    const total = this.allImages().length;
    if (total <= 1) return;
    this.activeIndex.update(i => (i + 1) % total);
  }

  setImage(index: number) {
    this.activeIndex.set(index);
  }
}