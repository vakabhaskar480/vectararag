import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { VectaraChat } from './vectara-chat/vectara-chat';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,VectaraChat],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('vectra-chat-app');
}
