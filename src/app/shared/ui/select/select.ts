import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

const noop = () => undefined;

/**
 * Token-styled single-select combobox. Keeps popup colors consistent across
 * operating systems while supporting the common keyboard interactions.
 */
@Component({
  selector: 'app-select',
  templateUrl: './select.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => Select),
      multi: true,
    },
  ],
})
export class Select implements ControlValueAccessor {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private onChange: (value: string | null) => void = noop;
  private onTouched: () => void = noop;

  readonly controlId = input.required<string>();
  readonly options = input.required<readonly string[]>();
  readonly placeholder = input('Selecciona una opción');
  readonly invalid = input(false);
  readonly describedBy = input<string | null>(null);

  protected readonly value = signal<string | null>(null);
  protected readonly expanded = signal(false);
  protected readonly activeIndex = signal(0);
  protected readonly disabled = signal(false);
  protected readonly activeOptionId = computed(
    () => `${this.controlId()}-option-${this.activeIndex()}`,
  );

  writeValue(value: unknown): void {
    this.value.set(typeof value === 'string' ? value : null);
    const selectedIndex = this.options().indexOf(this.value() ?? '');
    if (selectedIndex >= 0) this.activeIndex.set(selectedIndex);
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

    const selectedIndex = this.options().indexOf(this.value() ?? '');
    this.activeIndex.set(selectedIndex >= 0 ? selectedIndex : 0);
    this.expanded.set(true);
  }

  protected choose(option: string): void {
    this.value.set(option);
    this.onChange(option);
    this.onTouched();
    this.close();
  }

  protected markTouched(): void {
    this.onTouched();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;

    const options = this.options();
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        if (!this.expanded()) {
          this.toggle();
          return;
        }

        const direction = event.key === 'ArrowDown' ? 1 : -1;
        this.activeIndex.update((index) => (index + direction + options.length) % options.length);
        break;
      }
      case 'Home':
        if (this.expanded()) {
          event.preventDefault();
          this.activeIndex.set(0);
        }
        break;
      case 'End':
        if (this.expanded()) {
          event.preventDefault();
          this.activeIndex.set(options.length - 1);
        }
        break;
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!this.expanded()) {
          this.toggle();
          return;
        }

        const option = options[this.activeIndex()];
        if (option) this.choose(option);
        break;
      }
      case 'Escape':
        if (this.expanded()) {
          event.preventDefault();
          this.close();
        }
        break;
    }
  }

  @HostListener('document:click', ['$event'])
  protected closeOnOutsideClick(event: MouseEvent): void {
    if (this.expanded() && !this.element.nativeElement.contains(event.target as Node)) {
      this.close();
      this.onTouched();
    }
  }

  private close(): void {
    this.expanded.set(false);
  }
}
