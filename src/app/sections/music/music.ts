import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TRACKS } from '../../core/site';
import { Reveal } from '../../shared/directives/reveal';
import { Section } from '../../shared/ui/section/section';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';

@Component({
  selector: 'app-music',
  imports: [Section, SectionHeading, Reveal],
  templateUrl: './music.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Music {
  protected readonly tracks = TRACKS;
}
