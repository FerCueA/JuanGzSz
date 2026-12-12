import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  Injector,
  afterNextRender,
  computed,
  forwardRef,
  inject,
  input,
  runInInjectionContext,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

const noop = () => undefined;
const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;

/** Custom calendar popup whose appearance follows the site's design tokens. */
@Component({
  selector: 'app-date-picker',
  templateUrl: './date-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DatePicker),
      multi: true,
    },
  ],
})
export class DatePicker implements ControlValueAccessor {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private onChange: (value: string | null) => void = noop;
  private onTouched: () => void = noop;

  protected readonly trigger = viewChild<ElementRef<HTMLButtonElement>>('trigger');

  readonly controlId = input.required<string>();
  readonly invalid = input(false);
  readonly describedBy = input<string | null>(null);

  protected readonly value = signal<string | null>(null);
  protected readonly expanded = signal(false);
  protected readonly disabled = signal(false);
  protected readonly month = signal(this.firstOfMonth(new Date()));
  protected readonly activeDate = signal(this.dateKey(new Date()));
  protected readonly weekdayLabels = WEEKDAYS;
  protected readonly monthLabel = computed(() =>
    new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(this.month()),
  );
  protected readonly calendarWeeks = computed(() => {
    const month = this.month();
    const offset = (month.getDay() + 6) % 7;
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const cells: (number | null)[] = [
      ...Array.from({ length: offset }, () => null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ];

    while (cells.length % 7 !== 0) cells.push(null);
    return Array.from({ length: cells.length / 7 }, (_, index) =>
      cells.slice(index * 7, index * 7 + 7),
    );
  });
  protected readonly displayValue = computed(() => {
    const value = this.value();
    if (!value) return 'dd/mm/aaaa';

    return new Intl.DateTimeFormat('es-ES').format(this.parseDate(value));
  });

  writeValue(value: unknown): void {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      this.value.set(null);
      return;
    }

    const date = this.parseDate(value);
    if (this.dateKey(date) !== value) {
      this.value.set(null);
      return;
    }

    this.value.set(value);
    this.month.set(this.firstOfMonth(date));
    this.activeDate.set(value);
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
    if (disabled) this.expanded.set(false);
  }

  protected toggle(): void {
    if (this.disabled()) return;

    if (this.expanded()) {
      this.close();
      return;
    }

    const today = new Date();
    const activeDate = this.value() ? this.parseDate(this.value()!) : today;
    this.month.set(this.firstOfMonth(activeDate));
    this.activeDate.set(this.dateKey(activeDate));
    this.expanded.set(true);
    this.focusDateAfterRender(this.dateKey(activeDate));
  }

  protected moveMonth(offset: number): void {
    const current = this.month();
    const active = this.parseDate(this.activeDate());
    const nextMonth = new Date(current.getFullYear(), current.getMonth() + offset, 1);
    const day = Math.min(
      active.getDate(),
      new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate(),
    );
    const nextActive = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), day);
    this.month.set(nextMonth);
    this.activeDate.set(this.dateKey(nextActive));
  }

  protected selectDay(day: number): void {
    const date = new Date(this.month().getFullYear(), this.month().getMonth(), day);
    const value = this.dateKey(date);
    this.value.set(value);
    this.onChange(value);
    this.onTouched();
    this.trigger()?.nativeElement.focus();
    this.close();
  }

  protected dayKey(day: number): string {
    return this.dateKey(new Date(this.month().getFullYear(), this.month().getMonth(), day));
  }

  protected dayLabel(day: number): string {
    return new Intl.DateTimeFormat('es-ES', { dateStyle: 'full' }).format(
      new Date(this.month().getFullYear(), this.month().getMonth(), day),
    );
  }

  protected isSelected(day: number): boolean {
    return this.value() === this.dayKey(day);
  }

  protected isActive(day: number): boolean {
    return this.activeDate() === this.dayKey(day);
  }

  protected isToday(day: number): boolean {
    return this.dateKey(new Date()) === this.dayKey(day);
  }

  protected onDayKeydown(event: KeyboardEvent, day: number): void {
    const date = new Date(this.month().getFullYear(), this.month().getMonth(), day);
    let offset: number;

    switch (event.key) {
      case 'ArrowLeft':
        offset = -1;
        break;
      case 'ArrowRight':
        offset = 1;
        break;
      case 'ArrowUp':
        offset = -7;
        break;
      case 'ArrowDown':
        offset = 7;
        break;
      case 'Home':
        offset = -((date.getDay() + 6) % 7);
        break;
      case 'End':
        offset = 6 - ((date.getDay() + 6) % 7);
        break;
      case 'Escape':
        event.preventDefault();
        this.trigger()?.nativeElement.focus();
        this.close();
        return;
      default:
        return;
    }

    event.preventDefault();
    date.setDate(date.getDate() + offset);
    this.month.set(this.firstOfMonth(date));
    this.activeDate.set(this.dateKey(date));
    this.focusDateAfterRender(this.dateKey(date));
  }

  @HostListener('document:click', ['$event'])
  protected closeOnOutsideClick(event: MouseEvent): void {
    if (this.expanded() && !this.element.nativeElement.contains(event.target as Node)) {
      this.close();
      this.onTouched();
    }
  }

  @HostListener('document:focusin', ['$event'])
  protected closeWhenFocusLeaves(event: FocusEvent): void {
    if (this.expanded() && !this.element.nativeElement.contains(event.target as Node)) {
      this.close();
      this.onTouched();
    }
  }

  private focusDateAfterRender(date: string): void {
    runInInjectionContext(this.injector, () => {
      afterNextRender(() => {
        this.element.nativeElement
          .querySelector<HTMLButtonElement>(`[data-date="${date}"]`)
          ?.focus();
      });
    });
  }

  private close(): void {
    this.expanded.set(false);
  }

  private firstOfMonth(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  private dateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private parseDate(value: string): Date {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
}
