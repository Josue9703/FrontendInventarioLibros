import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneroCrearComponent } from './genero-crear.component';

describe('GeneroCrearComponent', () => {
  let component: GeneroCrearComponent;
  let fixture: ComponentFixture<GeneroCrearComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GeneroCrearComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GeneroCrearComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
