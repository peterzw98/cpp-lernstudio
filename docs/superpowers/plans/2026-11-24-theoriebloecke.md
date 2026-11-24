# Theorieblöcke Implementation Plan

**Goal:** Offline-Lernapp mit 16 Theorieblöcken, Minispielen, Lösungsvergleich, XP und 2 Probeklausuren.
**Architecture:** `blocks/*.md` → `parse.mjs` (reine Funktion) → `build.mjs` bettet Kurs, PDFs und Originallösungen in eine HTML ein. `core.js` hält die prüfbare Logik (Zustand, XP, Sterne, Abzeichen, Export), `app.js` nur die Oberfläche.
**Spec:** docs/superpowers/specs/2026-11-24-theoriebloecke-design.md. Freigabe 24.11.: alles bauen, Gamification auf die ganze App ausweiten. Ausführung: direkt in dieser Sitzung.

## Blockformat
Kopfzeilen `schlüssel: wert`, dann `## Abschnitt`, Absätze, Listen und Codezäune:
`cpp`, `out`, `text`, `merke` (`Angabe => Konstrukt => Code`), `bug`, `predict`, `gap`, `pick`, `task`.
Innerhalb von Code: `//HIDE` … `//SHOW` wird kompiliert, aber nicht angezeigt; `//!BUG` markiert die Fehlerzeile.

## Review Focus
- Alter Speicher vorhanden → neuer Kurs erscheint, alter Schlüssel bleibt unverändert.
- Defekter neuer Speicher → wird nicht überschrieben, bevor er gesichert ist.
- Fehlerhafter Import → Zustand unverändert; fremde Schlüssel (`__proto__`) wirkungslos.
- Mehrfachklick auf ein gelöstes Spiel → keine zusätzlichen XP.
- HTML in Antworten/Code → wird als Text gezeigt.

## Tasks
1. `parse.mjs`, `core.js`, `tests/` — Regeln oben als Tests.
2. `app.js`, Template, Styles — Block, Spiel, Vergleich, Training, Trophäen, Archiv, Probeklausur-Timer.
3. `blocks/01..16`, `p1`, `p2`.
4. `check-code.mjs` — kompiliert jeden Code, vergleicht echte Ausgaben, prüft Spiele und Checkliste.
5. Browserprüfung, beide HTML-Pfade ausliefern.
