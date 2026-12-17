"use client";

import { useEffect, useState } from "react";

const DISMISSED_KEY = "avasia-install-prompt-dismissed";

export default function InstallPrompt() {
  const [platform, setPlatform] = useState(null);
  const [visible, setVisible] = useState(false);
  const [installEvent, setInstallEvent] = useState(null);
  const [showSteps, setShowSteps] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    if (isStandalone || window.localStorage.getItem(DISMISSED_KEY) === "true") {
      return;
    }

    const userAgent = window.navigator.userAgent;
    const isIOS =
      /iPhone|iPad|iPod/i.test(userAgent) ||
      (window.navigator.platform === "MacIntel" &&
        window.navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(userAgent);

    if (isIOS) {
      setPlatform("ios");
      window.setTimeout(() => setVisible(true), 1800);
    } else if (isAndroid) {
      setPlatform("android");
      window.setTimeout(() => setVisible(true), 1800);
    } else {
      return;
    }

    function handleBeforeInstallPrompt(event) {
      event.preventDefault();
      setInstallEvent(event);
      setPlatform("android");
      setVisible(true);
    }

    function handleAppInstalled() {
      setVisible(false);
      setInstallEvent(null);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  function dismiss() {
    window.localStorage.setItem(DISMISSED_KEY, "true");
    setVisible(false);
  }

  async function install() {
    if (!installEvent) {
      setShowSteps(true);
      return;
    }

    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    setInstallEvent(null);

    if (choice?.outcome === "accepted") {
      setVisible(false);
    } else {
      setShowSteps(true);
    }
  }

  if (!visible || !platform) return null;

  return (
    <aside
      aria-label="Install Avasia"
      className="fixed left-4 right-4 z-50 mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:p-5"
      style={{ bottom: "calc(1rem + env(safe-area-inset-bottom))" }}
    >
      <div className="flex items-start gap-3">
        <div
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-lg font-bold text-white"
        >
          A
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-slate-900">Install Avasia</h2>
          <p className="mt-1 text-sm text-slate-600">
            Add the account portal to your home screen for quick access.
          </p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss install prompt"
          className="-mr-1 -mt-1 rounded-lg p-2 text-xl leading-none text-slate-500 hover:bg-slate-100"
        >
          ×
        </button>
      </div>

      {platform === "ios" && (
        <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
          Tap the <strong>Share</strong> button in your browser, then choose{" "}
          <strong>Add to Home Screen</strong>.
        </p>
      )}

      {platform === "android" && showSteps && (
        <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
          Open your browser menu and choose <strong>Install app</strong> or{" "}
          <strong>Add to Home screen</strong>.
        </p>
      )}

      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={dismiss}
          className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          Not now
        </button>
        {platform === "android" && (
          <button
            type="button"
            onClick={install}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          >
            {installEvent ? "Install app" : "How to install"}
          </button>
        )}
      </div>
    </aside>
  );
}
