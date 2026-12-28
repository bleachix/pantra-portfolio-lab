# AWS – geplanter Ausbau (nicht deployed)
Die mitgelieferte App läuft absichtlich ausschließlich lokal. Für eine produktionsfähige Cloud-Variante ist folgender Entwurf sinnvoll; er ist eine Lernaufgabe und kein fertiges Deployment.

```mermaid
flowchart LR
    U[Autorisierter Nutzer] --> A[Authentifizierte Web-App / API]
    A --> S[S3: private Dokumente]
    S --> Q[SQS: Prüfauftrag]
    Q --> W[Worker: Extraktion und Regeln]
    W --> D[DynamoDB: Status und Feststellungen]
    W --> S
    A --> D
    W -. optional .-> M[Databricks / Modell-Endpunkt]
```

## Architekturentscheidungen
- Vertrauliche Dokumente: private Buckets, Verschlüsselung, Zugriff nach Projekt- und Nutzerberechtigung, kurze Aufbewahrungsdauer.
- Uploads: vorab signierte zeitlich begrenzte URLs; Größenbeschränkung und Quarantäne. Niemals öffentliches Object Listing.
- Asynchrone Verarbeitung: Queue, Retry mit begrenzten Versuchen und Dead Letter Queue; idempotente Job-ID.
- Worker: z. B. ECS Fargate oder geeignete skalierbare Laufzeit. PDF-Auslese in isoliertem Prozess, Ressourcenlimits.
- IAM Least Privilege, gesicherte Secrets, Audit-Protokolle ohne Dokumentinhalt; Überwachung und Budgetwarnungen.
- Databricks-Integration erst nach Datenfreigabe und vertraglicher Klärung. Kein automatisches Übertragen von Kundendaten.
- Geschäftslogik aus app/engine.py wiederverwenden, API-Verträge stabil halten.

## Demonstrierbarer nächster Schritt
Mit synthetischen Dateien eine isolierte Entwicklungsumgebung provisionieren, Upload/Queue/Worker/Status testen, Fehlerpfad und IAM überprüfen, Ressourcen danach löschen. Cloud-Kosten sind nutzungs- und regionsabhängig. Das lokale Demo benötigt kein AWS-Konto.
