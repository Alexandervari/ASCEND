export class LoadingScreen {
  private readonly element: HTMLDivElement;

  constructor(private readonly root: HTMLElement) {
    this.element = document.createElement("div");
    this.element.className = "loading-screen";
    this.element.innerHTML = `
      <div class="loading-mark">A</div>
      <p class="eyebrow">VERTICAL ADVENTURE</p>
      <h1>ASCEND</h1>
      <div class="loading-track"><span></span></div>
      <p class="loading-status">INITIALIZING</p>
    `;
    this.root.append(this.element);
  }

  show(status: string): void {
    this.element.hidden = false;
    this.element.classList.remove("loading-screen--error");
    const statusElement = this.element.querySelector<HTMLElement>(".loading-status");

    if (statusElement) {
      statusElement.textContent = status;
    }
  }

  showError(message: string): void {
    this.element.hidden = false;
    this.element.classList.add("loading-screen--error");

    const statusElement = this.element.querySelector<HTMLElement>(".loading-status");
    if (statusElement) {
      statusElement.textContent = message;
    }
  }

  hide(): void {
    this.element.hidden = true;
  }
}