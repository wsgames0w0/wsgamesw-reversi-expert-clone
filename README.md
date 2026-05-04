# Reversi Expert

HTML、CSS、JavaScriptで動作する、高機能なリバーシゲームです。<br>
強力なAIを搭載しており、インストール不要でブラウザ上で手軽に遊ぶことができます。

## 特徴

### 1. 3つの難易度
プレイヤーのスキルに合わせて、以下の3つの難易度から選択可能です。
*   **EASY**: ランダムに手を打ちます。初心者向けです。
*   **NORMAL**: モンテカルロ法によるランダムシミュレーションを行い、最も勝率の高い手を打ちます。
*   **HARD**: 本格的なAIです。
    *   **中盤まで**: 反復深化（Iterative Deepening）を用いたAlpha-Beta探索を行います。制限時間（約10秒）の範囲内で可能な限り深く読みます。
    *   **終盤**: 残り12手以下になると「完全読み」モードに切り替わり、勝敗と石差を正確に読み切って最善手を打ちます。

### 2. 本格的な評価関数
AIの判断基準となる評価関数は、[リバーシのプログラム（Java）](https://github.com/wsgames0w0/wsgamesw-reversi)を参考にJavaScriptへ移植しました。以下の要素を複合的に評価しています。
*   **確定石 (Stable Discs)**: 隅（コーナー）や、そこから続く裏返されない石。
*   **開放度 (Liberty)**: 石の周りの空きマスの少なさ。
*   **着手可能数 (Mobility)**: 打てる場所の多さ。
*   **辺の形 (Edge Patterns)**: ウィング、ブロック、山などの辺のパターン分析。
*   **危険地帯**: C打ち、X打ちに対するペナルティ。

### 3. モダンで快適なUI
*   **ダークテーマ**: 目に優しく、没入感のあるデザイン。
*   **アニメーション**: 石が裏返る際のアニメーションや、直前の手のハイライト（赤枠表示）により、対局の状況が分かりやすくなっています。
*   **スムーズな進行**: パス発生時はアラート等で中断させず、画面上のメッセージで通知してスムーズに進行します。

## 実行方法

特別な環境構築やビルドは不要です。

1.  このフォルダ内の `index.html` をWebブラウザ（Chrome, Edge, Firefox, Safariなど）で開いてください。
2.  タイトル画面で「手番（先手・黒 / 後手・白）」と「難易度」を選択し、「START GAME」をクリックすると対局が始まります。

## ファイル構成

*   `index.html`: ゲームのメイン画面構成
*   `style.css`: デザインとアニメーション定義
*   `js/`
    *   `main.js`: アプリケーションのエントリーポイント
    *   `game.js`: ゲーム進行管理（UI連携、ルール制御）
    *   `board.js`: リバーシの盤面ロジック
    *   `ai.js`: AIの思考ルーチン（探索アルゴリズム）
    *   `evaluator.js`: 盤面の評価関数
    *   `constants.js`: 定数定義

## 参考文献

本プロジェクトの評価関数は、以下のリポジトリを参考に実装しました。<br>
https://github.com/wsgames0w0/wsgamesw-reversi

## ライセンス

このプロジェクトはMITライセンスの下で公開されています。

### MIT License

```
MIT License

Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

MITライセンスの詳細については、[Open Source Initiative](https://opensource.org/licenses/MIT)をご参照ください。

## 更新履歴

- 2026/5/4
    - Normalのアルゴリズムをモンテカルロ法に変更

## 備考

本アプリは[Google Antigravity](https://antigravity.google/)により作成されました<br>
本アプリを使用して発生した問題に関して、著者（開発者？）は一切の責任を負いません
