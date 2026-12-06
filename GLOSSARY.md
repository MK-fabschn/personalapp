# Fabse

Persönliches Dashboard für To-Dos, Kalender, Training, Finanzen, Journal und MedAT-Karteikarten einer einzelnen Person.

## Kalender

**Termin**:
Ein Eintrag mit Beginn und Ende (mit Uhrzeit, ganztägig oder mehrtägig), der genau einem Kalender angehört.
_Avoid_: Event, Eintrag

**Kalender**:
Eine benannte Sammlung von Terminen, die einzeln ein- und ausgeblendet werden kann (z. B. „Schule“, „Matura“, der Standardkalender).
_Avoid_: Liste, Kategorie

**Standardkalender**:
Der Kalender, in dem neue Termine landen, wenn kein anderer gewählt wird.
_Avoid_: Hauptkalender, Default

**Freigegebener Kalender**:
Ein Kalender, den eine andere Person geteilt hat; in der App nur lesbar.
_Avoid_: Geteilter Kalender, Abo

**Serie**:
Ein Termin, der sich wöchentlich wiederholt, optional bis zu einem Enddatum; einzelne Termine der Serie können ausfallen.
_Avoid_: Wiederholung, Dauertermin

**Schul-Block**:
Wiederkehrender Termin für die Schulzeit eines Wochentags, ohne Unterrichtsfächer.
_Avoid_: Stundenplan, Unterricht

**Schulweg**:
Wiederkehrender Termin für die Fahrt zur Schule oder nach Hause, direkt vor bzw. nach dem Schul-Block.
_Avoid_: Fahrt, Pendeln

**Schulfreier Tag**:
Ein Tag (oder Zeitraum), an dem Schul-Block und Schulweg entfallen, z. B. Ferien oder Feiertage.
_Avoid_: Ausnahme, Feiertag

**Sync**:
Der Abgleich der Termine in beide Richtungen zwischen App und iCloud-Kalender.
_Avoid_: Import, Abo

## Training

**Einheit**:
Eine aufgezeichnete sportliche Aktivität (z. B. ein Lauf), die von Garmin übernommen wird.
_Avoid_: Workout, Aktivität, Session

## To-Dos

**Kategorie**:
Farbige Zuordnung eines To-Dos zu einem Lebensbereich (Sport, Schule, Musik, Studium, Privat, Feuerwehr).
_Avoid_: Tag, Label, Liste

**Geplanter Tag**:
Der Tag, an dem ein To-Do erledigt werden soll. Die App legt ihn selbst fest (höchstens 3 To-Dos pro Tag, wichtige und ältere zuerst) und verteilt Liegengebliebenes jeden Tag neu. Gespeichert in `todos.due_date`.
_Avoid_: Fälligkeit, Deadline

## Finanzen

**Umbuchung**:
Eine Geldbewegung zwischen zwei eigenen Konten, die aus zwei verknüpften Buchungen besteht.
_Avoid_: Transfer, Überweisung

## MedAT

**Deck**:
Eine Sammlung von Stapeln zu einem Untertest des MedAT (z. B. „Gedächtnis & Merkfähigkeit“).
_Avoid_: Kurs, Ordner

**Stapel**:
Eine Menge Karteikarten, die gemeinsam gelernt werden (z. B. „Major-Liste“, „Geburtstage“).
_Avoid_: Deck (für einen einzelnen Stapel), Set

**Karte**:
Vorderseite mit Frage, Rückseite mit Antwort, optional ein Zusatz (z. B. Kategorie oder genaues Datum).
_Avoid_: Notiz, Frage

**Runde**:
Ein Durchgang durch alle Karten eines Stapels: richtig beantwortete Karten sind erledigt, falsche kommen wieder; ist keine Karte mehr offen, beginnt eine neue, gemischte Runde.
_Avoid_: Session, Wiederholung

**Übung**:
Ein Untertest, der für sich trainiert wird (z. B. Wortflüssigkeit, Drähte biegen), entweder abwechselnd täglich oder mit einer Mindestzahl pro Woche (Mo–So).
_Avoid_: Aufgabe, Training (das ist der Reiter für Sport)

**Übungsplan**:
Die Übersicht im MedAT-Reiter, welche Übungen heute fällig sind und wie viele diese Woche schon erledigt sind.
_Avoid_: Lernplan, Stundenplan

**Übungstermin**:
Ein Termin im Kalender „MedAT“ für eine Übung an einem Tag, so lang wie der Untertest im MedAT. Wird aus dem Übungsplan erzeugt und nur dort geändert.
_Avoid_: Lerneinheit, Session
