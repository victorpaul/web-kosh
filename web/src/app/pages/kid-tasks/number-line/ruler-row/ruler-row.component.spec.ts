import { TestBed } from '@angular/core/testing';
import { RulerOp, RulerTask } from '../number-line.model';
import { RulerRowComponent } from './ruler-row.component';

function render(op: RulerOp, task: RulerTask, max: number, example: boolean): HTMLElement {
  const fixture = TestBed.createComponent(RulerRowComponent);
  fixture.componentRef.setInput('op', op);
  fixture.componentRef.setInput('task', task);
  fixture.componentRef.setInput('max', max);
  fixture.componentRef.setInput('example', example);
  fixture.componentRef.setInput('height', 43);
  fixture.detectChanges();
  return fixture.nativeElement;
}
const count = (row: HTMLElement, selector: string): number => row.querySelectorAll(selector).length;

describe('RulerRowComponent placeholders', () => {
  it('puts a dot under the first number and over every number of the ruler', () => {
    for (const max of [10, 20]) expect(count(render('add', { a: 2, b: 3 }, max, false), '.dot')).toBe(max + 2);
  });

  it('never marks the start in a row the child solves', () => {
    expect(count(render('sub', { a: 8, b: 3 }, 10, false), '.dot.marked')).toBe(0);
  });

  it('marks the first number and its place in the example', () => {
    const marked = render('add', { a: 6, b: 3 }, 10, true).querySelectorAll('.dot.marked');
    const place = Array.from(render('add', { a: 6, b: 3 }, 10, true).querySelectorAll('.label')).find((label) => label.textContent === '6')!;
    expect(marked.length).toBe(2);
    expect(marked[1].getAttribute('cx')).toBe(place.getAttribute('x'));
  });

  it('draws one arc over the second number, as a done jump only in the example', () => {
    expect(count(render('add', { a: 2, b: 3 }, 10, false), '.over-second.placeholder')).toBe(1);
    expect(count(render('add', { a: 6, b: 3 }, 10, true), '.over-second.jump')).toBe(1);
  });
});
