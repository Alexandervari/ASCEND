export class MainMenu {
  private readonly element: HTMLDivElement;
  private readonly notice: HTMLParagraphElement;

  constructor(private readonly root: HTMLElement) {
    this.element = document.createElement("div");
    this.element.className = "main-menu";
    this.element.hidden = true;
    this.element.innerHTML = `
      <header class="menu-header">
        <a class="brand" href="#" aria-label="ASCEND home">ASCEND<span>®</span></a>
        <span class="build-label">PRE-ALPHA · 0.1.0</span>
      </header>
      <main class="menu-content">
        <p class="eyebrow">THE WORLD IS BELOW</p>
        <h1>ASCEND</h1>
        <p class="menu-subtitle">Every step takes you higher.</p>
        <div class="menu-actions">
          <button class="primary-button" type="button" data-action="start">
            <span>START CLIMBING</span>
            <span aria-hidden="true">↗</span>
          </button>
          <button class="secondary-button" type="button" data-action="settings">
            SETTINGS
          </button>
        </div>
        <p class="menu-notice" aria-live="polite"></p>
      </main>
      <footer class="menu-footer">
        <span>ASCEND PROJECT</span>
        <span>BUILT FOR THE CLIMB</span>
      </footer>
      <section class="settings-panel" hidden aria-label="Settings">
        <div class="settings-card">
          <button class="close-button" type="button" data-action="close" aria-label="Close settings">×</button>
          <p class="eyebrow">PREFERENCES</p>
          <h2>SETTINGS</h2>
          <p>Graphics and control options will be added as their systems are implemented.</p>
        </div>
      </section>
    `;

    const notice = this.element.querySelector<HTMLParagraphElement>(".menu-notice");
    if (!notice) {
      throw new Error("Main menu notice element is missing.");
    }
    this.notice = notice;

    this.element.addEventListener("click", (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const action = target.closest<HTMLButtonElement>("[data-action]")?.dataset.action;

      if (action === "start") {
        this.notice.textContent = "The first playable climbing build is coming next.";
      }

      if (action === "settings") {
        this.toggleSettings(true);
      }

      if (action === "close") {
        this.toggleSettings(false);
      }
    });

    this.root.append(this.element);
  }

  show(): void {
    this.element.hidden = false;
  }

  private toggleSettings(open: boolean): void {
    const panel = this.element.querySelector<HTMLElement>(".settings-panel");
    if (panel) {
      panel.hidden = !open;
    }
  }
}