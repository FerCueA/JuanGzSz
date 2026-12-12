import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Shared heading pattern for content sections.
 * Optional projected content is intended for a short supporting paragraph.
 */
@Component({
  selector: 'app-section-heading',
  templateUrl: './section-heading.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionHeading {
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
}
