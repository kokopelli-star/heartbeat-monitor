# heartbeat-monitor
死活監視用モニタリングシステム

## 全体像のシーケンス図

```mermaid
sequenceDiagram
    actor User as ユーザー
    participant Mac as Mac<br/>(ローカル)
    participant Cloud as Google Drive<br/>(クラウド)
    participant VPS as MT5<br/>(VPS)

    Note over User, VPS: 【Step 0: 事前準備】
    User->>Mac: 1. Google Driveアプリで<br/>同期対象フォルダを設定
    User->>VPS: 2. VPS上でGoogle Driveフォルダと<br/>MT5用フォルダを同期設定

    Note over User, VPS: 【Step 1〜: 通常の運用】

    Note over User, Mac: 【Step 1: 作業】
    User->>Mac: 設定したフォルダに<br/>ファイルを保存

    Note over Mac, Cloud: 【Step 2: アップロード】
    Mac->>Cloud: 自動同期 (アップロード)
    
    Note over Cloud, VPS: 【Step 3: ダウンロード】
    Cloud-->>VPS: 自動同期 (吸い上げ)
    Note right of VPS: VPS上のGoogle Driveフォルダに<br/>ファイルが到着

```
