import { ChangeDetectionStrategy, Component } from '@angular/core';
import { UPCOMING_SHOWS } from '../../core/site';
import { Reveal } from '../../shared/directives/reveal';
import { Section } from '../../shared/ui/section/section';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';

@Component({
  selector: 'app-shows',
  imports: [Section, SectionHeading, Reveal],
  templateUrl: './shows.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shows {
  protected readonly shows = UPCOMING_SHOWS;
}
