
import { Component, input, output, computed } from '@angular/core';

@Component({
  selector: 'app-mockup-card',
  standalone: true,
  template: `
    <div class="group relative bg-white rounded-2xl border border-brand-umber/10 shadow-sm overflow-hidden transition-all hover:shadow-2xl">
      
      <!-- Studio HUD Meta -->
      <div class="absolute top-4 left-4 right-4 z-20 flex justify-between items-start opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        <div class="flex flex-col gap-1">
          <span class="bg-brand-umber/90 text-brand-light text-[8px] font-mono px-2 py-0.5 rounded uppercase tracking-[0.2em] pointer-events-auto">
            {{ title() }}
          </span>
          @if (videoUrl()) {
            <span class="bg-brand-rose text-white text-[8px] font-mono px-2 py-0.5 rounded uppercase tracking-[0.2em] flex items-center gap-1 pointer-events-auto">
              <div class="h-1 w-1 bg-white rounded-full animate-pulse"></div>
              VE-2.0
            </span>
          }
        </div>
        
        <div class="flex gap-2 pointer-events-auto">
          <button (click)="download()" class="h-8 w-8 rounded-lg bg-white/95 shadow-lg flex items-center justify-center text-brand-umber hover:bg-brand-rose hover:text-white transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>
          @if (!videoUrl() && !videoLoading() && !loading()) {
            <button (click)="requestVideo.emit()" class="h-8 w-8 rounded-lg bg-brand-rose shadow-lg flex items-center justify-center text-white hover:bg-brand-umber transition-all" title="Synthesize Motion">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
          }
        </div>
      </div>

      <!-- Canvas Area -->
      <div class="relative bg-brand-light/20 overflow-hidden" [class]="aspectClass()">
        <!-- Loading Overlay -->
        @if (loading() || videoLoading()) {
          <div class="absolute inset-0 skeleton flex flex-col items-center justify-center p-8 text-center bg-white/50 backdrop-blur-md z-30">
            @if (videoLoading()) {
              <div class="relative w-12 h-12 mb-4">
                <div class="absolute inset-0 border-2 border-brand-rose/20 rounded-full"></div>
                <div class="absolute inset-0 border-2 border-brand-rose border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p class="text-[9px] font-black uppercase tracking-[0.3em] text-brand-umber animate-pulse">Computing Sequence</p>
              <p class="text-[8px] text-brand-rose mt-2 font-mono">MODEL: VEO-2.0</p>
            } @else {
               <div class="h-6 w-6 border-2 border-brand-rose/30 border-t-brand-rose rounded-full animate-spin"></div>
            }
          </div>
        }

        <!-- Error Overlay -->
        @if (videoError() && !videoLoading()) {
          <div class="absolute inset-0 bg-brand-umber/90 backdrop-blur-sm z-30 flex flex-col items-center justify-center p-8 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-brand-rose mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p class="text-[10px] font-black uppercase tracking-widest text-brand-light mb-2">Access Restricted</p>
            <p class="text-[9px] text-brand-beige font-mono mb-4">{{ videoError() }}</p>
            <button (click)="requestVideo.emit()" class="text-[8px] font-bold uppercase tracking-widest text-brand-rose hover:text-brand-light transition-colors border border-brand-rose px-3 py-1.5 rounded">
              Retry Sync
            </button>
          </div>
        }

        <!-- Content -->
        @if (videoUrl()) {
          <video 
            [src]="videoUrl()" 
            class="h-full w-full object-cover" 
            autoplay 
            loop 
            muted 
            playsinline
          ></video>
        } @else if (imageUrl()) {
          <img [src]="imageUrl()" [alt]="title()" class="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110" />
        }
      </div>

      <!-- Studio Footer Metadata -->
      <div class="p-5 flex items-center justify-between bg-white border-t border-brand-umber/5">
        <div class="flex flex-col">
          <span class="text-[11px] font-black text-brand-umber uppercase tracking-[0.2em]">{{ title() }}</span>
          <span class="text-[8px] font-mono text-brand-rose mt-1 uppercase tracking-widest">Nano-Banana: Active</span>
        </div>
        
        <div class="flex items-center gap-3">
           @if (videoUrl()) {
              <div class="flex items-center gap-2 px-2 py-0.5 bg-brand-rose/5 rounded border border-brand-rose/10">
                <div class="h-1 w-1 bg-brand-rose rounded-full animate-pulse"></div>
                <span class="text-[8px] font-mono font-bold text-brand-rose">LIVE</span>
              </div>
           }
           <div class="h-10 w-10 rounded-lg bg-brand-light flex items-center justify-center text-brand-beige border border-brand-beige/20 shadow-inner">
             <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 20a10.003 10.003 0 006.2-2.24l.054.09c-1.744 2.772-2.753 6.054-2.753 9.571m-3.44-2.04L12 14l2.44 3.571m-3.44-2.04L9 12l3-3 3 3-3 3z" />
             </svg>
           </div>
        </div>
      </div>
    </div>
  `,
  host: {
    'class': 'block'
  }
})
export class MockupCardComponent {
  imageUrl = input<string>('');
  videoUrl = input<string | null>(null);
  title = input<string>('');
  loading = input<boolean>(false);
  videoLoading = input<boolean>(false);
  videoError = input<string | null>(null);
  
  requestVideo = output<void>();

  aspectClass = computed(() => {
    const t = this.title().toLowerCase();
    if (t.includes('billboard') || t.includes('desktop')) return 'aspect-video';
    if (t.includes('mobile')) return 'aspect-[9/16] max-h-[600px] mx-auto';
    return 'aspect-square';
  });

  download() {
    const assetUrl = this.videoUrl() || this.imageUrl();
    if (!assetUrl) return;
    const link = document.createElement('a');
    link.href = assetUrl;
    link.download = `mockinbit-asset-${this.title().replace(/\s+/g, '-').toLowerCase()}.${this.videoUrl() ? 'mp4' : 'png'}`;
    link.click();
  }
}
