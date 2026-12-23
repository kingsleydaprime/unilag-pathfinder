/**
 * A binary min-heap: a queue that always hands back the smallest item first.
 *
 * It is a tree stored in a plain array. The item at index i has its parent at
 * (i - 1) / 2 rounded down, and its children at 2i + 1 and 2i + 2. One rule
 * holds everywhere: a parent is never bigger than its children, so the smallest
 * item is always at index 0.
 *
 * push and pop only walk up or down one branch, so each takes O(log n) steps.
 */
export class MinHeap<T> {
  private items: { value: T; priority: number }[] = [];

  get size() {
    return this.items.length;
  }

  push(value: T, priority: number) {
    this.items.push({ value, priority });
    this.moveUp(this.items.length - 1);
  }

  pop(): { value: T; priority: number } | undefined {
    const smallest = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0 && last) {
      this.items[0] = last; // fill the gap at the top, then restore the rule
      this.moveDown(0);
    }
    return smallest;
  }

  private moveUp(index: number) {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.items[parent].priority <= this.items[index].priority) return;
      this.swap(index, parent);
      index = parent;
    }
  }

  private moveDown(index: number) {
    while (true) {
      const left = 2 * index + 1;
      const right = left + 1;
      let smallest = index;
      if (left < this.size && this.items[left].priority < this.items[smallest].priority) smallest = left;
      if (right < this.size && this.items[right].priority < this.items[smallest].priority) smallest = right;
      if (smallest === index) return;
      this.swap(index, smallest);
      index = smallest;
    }
  }

  private swap(a: number, b: number) {
    [this.items[a], this.items[b]] = [this.items[b], this.items[a]];
  }
}
