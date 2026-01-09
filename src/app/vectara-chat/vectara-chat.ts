import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: any[];
  error?: boolean;
}

@Component({
  selector: 'app-vectara-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vectara-chat.html',
  styleUrls: ['./vectara-chat.css']
})
export class VectaraChat implements OnInit {
  @ViewChild('messagesEnd') private messagesEnd!: ElementRef;

  messages: Message[] = [];
  input: string = '';
  loading: boolean = false;
    // Configurable factual consistency threshold
  private readonly FACTUAL_CONSISTENCY_THRESHOLD = 0.9;

  // Replace with your actual Vectara credentials
  private readonly VECTARA_API_KEY = 'zut_Wt9Asn2guvPgQgcJQCfGvzB9oSImO7P84Ed_9Q';
  private readonly CUSTOMER_ID = '1524580530';
  private readonly CORPUS_KEY = 'myahpdata'; 

  // Add to constructor
constructor(
  private http: HttpClient,
  private sanitizer: DomSanitizer
) {}

  ngOnInit() {
    this.messages.push({
      role: 'assistant',
      content: 'Hello! Ask me anything about the documents in the knowledge base.'
    });
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom(): void {
    try {
      this.messagesEnd.nativeElement.scrollIntoView({ behavior: 'smooth' });
    } catch(err) { }
  }

  formatMessage(content: string): SafeHtml {
  // Convert markdown-style formatting to HTML
  let formatted = content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
    .replace(/\*(.*?)\*/g, '<em>$em</em>') // Italic
    .replace(/\n/g, '<br>'); // Line breaks
  
  return this.sanitizer.bypassSecurityTrustHtml(formatted);
}

 
async sendMessage() {
  if (!this.input.trim() || this.loading) return;

  const userMessage: Message = { role: 'user', content: this.input };
  this.messages.push(userMessage);
  const question = this.input;
  this.input = '';
  this.loading = true;

  try {
    const result = await this.queryVectara(question);
    
    console.log('=== FULL VECTARA RESPONSE ===');
    console.log(result);
    
    let assistantMessage = '';
    let sources = [];
    const factualScore = result.factual_consistency_score || 0;
    
    console.log('Factual Consistency Score:', factualScore);
    
    // Check if factual consistency score is above threshold
    if (factualScore < 0.9) {
      this.messages.push({
        role: 'assistant',
        content: `I found some information, but I'm not confident enough in the accuracy of my response (confidence score: ${(factualScore * 100).toFixed(1)}%). Please try rephrasing your question or asking something more specific.`,
        error: true
      });
      this.loading = false;
      return;
    }
    
    // Extract the generated summary
    if (result.summary) {
      assistantMessage = result.summary;
    } else if (result.answer) {
      assistantMessage = result.answer;
    }
    
    // Extract search results
    if (result.search_results) {
      sources = result.search_results;
    }
    
    if (!assistantMessage) {
      assistantMessage = 'No response generated.';
    }

    this.messages.push({
      role: 'assistant',
      content: assistantMessage,
      sources: sources.slice(0, 5)
    });
  } catch (error: any) {
    console.error('Full error:', error);
    this.messages.push({
      role: 'assistant',
      content: `Error: ${error.message}`,
      error: true
    });
  } finally {
    this.loading = false;
  }
}

  private queryVectara(question: string): Promise<any> {
  const headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'customer-id': this.CUSTOMER_ID,
    'x-api-key': this.VECTARA_API_KEY
  });

  const body = {
    query: question,
    search: {
      corpora: [
        {
          corpus_key: this.CORPUS_KEY,
          metadata_filter: '',
          lexical_interpolation: 0.005,
          custom_dimensions: {}
        }
      ],
      offset: 0,
      limit: 25,
      context_configuration: {
        sentences_before: 2,
        sentences_after: 2,
        start_tag: '%START_SNIPPET%',
        end_tag: '%END_SNIPPET%'
      },
      reranker: {
        type: 'customer_reranker',
        reranker_id: 'rnk_272725719'
      }
    },
    stream_response: false,  // Set to false for easier handling
    generation: {
      generation_preset_name: 'vectara-summary-table-md-query-ext-jan-2025-gpt-4o',
      response_language: 'eng',
      enable_factual_consistency_score: true
    },
    save_history: true
  };

  return this.http.post('https://api.vectara.io/v2/query', body, { headers }).toPromise();
}

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}