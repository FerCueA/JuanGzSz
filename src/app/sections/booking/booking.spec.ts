import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Booking } from './booking';

describe('Booking', () => {
  let fixture: ComponentFixture<Booking>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Booking] }).compileComponents();
    fixture = TestBed.createComponent(Booking);
    await fixture.whenStable();
  });

  function submitLink(): HTMLAnchorElement {
    return fixture.nativeElement.querySelector('a[href^="https://wa.me/"]') as HTMLAnchorElement;
  }

  it('should build a WhatsApp link from the form values', () => {
    expect(submitLink()).toBeTruthy();
    expect(submitLink().getAttribute('href')).toContain('wa.me/');
  });

  it('should show validation errors when required fields are empty', async () => {
    submitLink().dispatchEvent(new Event('click'));
    await fixture.whenStable();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Escribe tu nombre.');
    expect(text).toContain('Elige el tipo de evento.');
  });

  it('should allow choosing an event type with the keyboard', async () => {
    const combobox = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLButtonElement;

    combobox.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    combobox.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    combobox.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(combobox.textContent).toContain('Evento privado');
    expect(combobox.getAttribute('aria-expanded')).toBe('false');
  });

  it('should choose a date from the custom calendar', async () => {
    const dateButton = fixture.nativeElement.querySelector('#booking-date') as HTMLButtonElement;
    dateButton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const calendar = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    const firstDate = calendar.querySelector('[data-date]') as HTMLButtonElement;
    firstDate.click();
    fixture.detectChanges();

    expect(dateButton.textContent).not.toContain('dd/mm/aaaa');
    expect(dateButton.getAttribute('aria-expanded')).toBe('false');
  });
});
