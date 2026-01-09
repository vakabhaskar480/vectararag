import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VectaraChat } from './vectara-chat';

describe('VectaraChat', () => {
  let component: VectaraChat;
  let fixture: ComponentFixture<VectaraChat>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VectaraChat]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VectaraChat);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
