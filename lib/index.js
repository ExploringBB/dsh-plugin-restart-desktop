import { TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";

/**
 * Host half of the restart-desktop feature.
 *
 * A Typert Remote service (`restartDesktop`) that the browser button calls to
 * request an orderly DSH Desktop restart. The restart is delegated to the
 * desktop host's `desktopActions.requestRestart()` (Electron `app.relaunch()`),
 * which only exists in the desktop profile — on a headless `web` profile the
 * method answers `{ ok: false }` instead.
 *
 * @module dsh-plugin-restart-desktop
 */

/** Cordis service key and wire namespace for the generated Remote. */
const SERVICE_KEY = "restartDesktop";

export default class RestartDesktopService extends TypertRemoteService {
  constructor(ctx) {
    super(ctx, SERVICE_KEY);
  }

  /**
   * Request an orderly DSH Desktop restart.
   *
   * The restart is deferred by one macrotask so the RPC response can flush
   * before the host tree tears down; the launcher then relaunches the process.
   *
   * @returns `{ ok: true }` on acceptance, or `{ ok: false, error }` when the
   *   desktop restart capability is unavailable (e.g. headless web profile).
   */
  async restart() {
    const actions = this.ctx.get("desktopActions");
    if (actions === undefined || typeof actions.requestRestart !== "function") {
      return { ok: false, error: "桌面重启服务不可用（仅 DSH Desktop 桌面版支持）" };
    }

    const fire = () => actions.requestRestart().catch(() => {});
    const timer = this.ctx.get("timer");
    if (timer !== undefined && typeof timer.timeout === "function") {
      timer.timeout(fire, 0);
    } else {
      fire();
    }
    return { ok: true };
  }
}
