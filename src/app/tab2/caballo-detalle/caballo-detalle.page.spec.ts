import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CaballoDetallePage } from './caballo-detalle.page';

describe('CaballoDetallePage', () => {
  let component: CaballoDetallePage;
  let fixture: ComponentFixture<CaballoDetallePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CaballoDetallePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
