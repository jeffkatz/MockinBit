
import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService } from './services/ai.service';
import { MockupCardComponent } from './components/mockup-card.component';

export type MockupType = 'mug' | 'tshirt' | 'billboard' | 'phone' | 'laptop';

interface MockupItem {
  type: MockupType;
  url: string;
  videoUrl: string | null;
  loading: boolean;
  videoLoading: boolean;
  videoError: string | null;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, MockupCardComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private aiService = inject(AiService);

  uploadedImage = signal<string | null>(null);
  productDescription = signal<string>('');
  isAnalyzing = signal<boolean>(false);
  isGenerating = signal<boolean>(false);
  editPrompt = signal<string>('');
  
  mockups = signal<MockupItem[]>([
    { type: 'mug', url: '', videoUrl: null, loading: false, videoLoading: false, videoError: null },
    { type: 'tshirt', url: '', videoUrl: null, loading: false, videoLoading: false, videoError: null },
    { type: 'phone', url: '', videoUrl: null, loading: false, videoLoading: false, videoError: null },
    { type: 'laptop', url: '', videoUrl: null, loading: false, videoLoading: false, videoError: null },
    { type: 'billboard', url: '', videoUrl: null, loading: false, videoLoading: false, videoError: null }
  ]);

  statusMessage = signal<string>('System Idle');
  logs = signal<string[]>(['[SYS] Design Studio Workspace Initialized']);

  addLog(msg: string) {
    this.logs.update(l => [...l.slice(-4), `[${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}] ${msg}`]);
  }

  async onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        this.uploadedImage.set(base64);
        this.addLog(`Imported ${file.name}`);
        await this.analyzeImage(base64);
      };
      reader.readAsDataURL(file);
    }
  }

  async analyzeImage(base64: string) {
    this.isAnalyzing.set(true);
    this.statusMessage.set('Protecting Product DNA');
    this.addLog('Analyzing asset geometry...');
    try {
      const desc = await this.aiService.analyzeProduct(base64);
      this.productDescription.set(desc);
      this.statusMessage.set('Asset Identity Verified');
      this.addLog('Consistency map generated.');
    } catch (err) {
      this.statusMessage.set('Analysis Interrupted');
      this.addLog('ERROR: Analysis failed.');
      console.error(err);
    } finally {
      this.isAnalyzing.set(false);
    }
  }

  async generateAllMockups() {
    if (!this.productDescription()) return;

    this.isGenerating.set(true);
    this.statusMessage.set('Rendering Frameworks');
    this.addLog('Initializing batch render...');
    
    const tasks = this.mockups().map(async (m) => {
      this.updateMockupState(m.type, { loading: true, url: '', videoUrl: null, videoError: null });
      try {
        const url = await this.aiService.generateMockup(this.productDescription(), m.type, this.editPrompt());
        this.updateMockupState(m.type, { url, loading: false });
        this.addLog(`Frame ${m.type} rendered.`);
      } catch (err) {
        console.error(`Error generating ${m.type}:`, err);
        this.updateMockupState(m.type, { loading: false });
        this.addLog(`ERROR: ${m.type} failed.`);
      }
    });

    await Promise.all(tasks);
    this.statusMessage.set('Render Complete');
    this.isGenerating.set(false);
  }

  async generateVideo(mockup: MockupItem) {
    if (!mockup.url) return;
    
    this.updateMockupState(mockup.type, { videoLoading: true, videoError: null });
    this.statusMessage.set(`Synthesizing ${mockup.type} Motion`);
    this.addLog(`Starting Veo 2.0 sequence for ${mockup.type}...`);
    
    try {
      const videoUrl = await this.aiService.generateVideo(
        this.productDescription(), 
        mockup.url, 
        mockup.type
      );
      this.updateMockupState(mockup.type, { videoUrl, videoLoading: false });
      this.statusMessage.set('Motion Sequence Complete');
      this.addLog(`Promo video for ${mockup.type} is ready.`);
    } catch (err: any) {
      console.error(`Error generating video for ${mockup.type}:`, err);
      let errorMsg = 'Video generation failed.';
      
      if (err.message?.includes('403') || JSON.stringify(err).includes('403')) {
        errorMsg = 'RESTRICTED: API key lacks Veo 2.0 permissions.';
        this.addLog('SECURITY: 403 Forbidden - Check Veo 2.0 enablement.');
      } else {
        this.addLog(`ERROR: Video failed for ${mockup.type}.`);
      }
      
      this.updateMockupState(mockup.type, { videoLoading: false, videoError: errorMsg });
      this.statusMessage.set('Motion Task Interrupted');
    }
  }

  updateMockupState(type: MockupType, state: Partial<MockupItem>) {
    this.mockups.update(list => list.map(m => m.type === type ? { ...m, ...state } : m));
  }

  async applyEdit() {
    if (!this.editPrompt().trim()) return;
    this.statusMessage.set('Applying Scene Transformation');
    this.addLog(`Processing atmosphere request: "${this.editPrompt().slice(0, 20)}..."`);
    await this.generateAllMockups();
  }

  reset() {
    this.uploadedImage.set(null);
    this.productDescription.set('');
    this.editPrompt.set('');
    this.statusMessage.set('System Idle');
    this.logs.set(['[SYS] Workspace Reset']);
    this.mockups.set([
      { type: 'mug', url: '', videoUrl: null, loading: false, videoLoading: false, videoError: null },
      { type: 'tshirt', url: '', videoUrl: null, loading: false, videoLoading: false, videoError: null },
      { type: 'phone', url: '', videoUrl: null, loading: false, videoLoading: false, videoError: null },
      { type: 'laptop', url: '', videoUrl: null, loading: false, videoLoading: false, videoError: null },
      { type: 'billboard', url: '', videoUrl: null, loading: false, videoLoading: false, videoError: null }
    ]);
  }
}
