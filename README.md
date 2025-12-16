# ExamPrep (Expo + Expo Router)

MVP для подготовки к экзаменам на базе одного кода для Web/Android/iOS. Используется Expo Router, TypeScript, SQLite и хранилище файлов через `expo-file-system`. Поддерживается рендер Markdown + LaTeX, тренировка, XP/уровни/streak и опциональная синхронизация по Sync-Key.

## Запуск

```bash
npm install
npm run start        # выбор платформы в Expo
npm run web          # web-версия
npm run android/ios  # нативные билды через Expo
```

## Структура

- `app/` — экраны Expo Router: главная, предметы, предмет, материал, тренировка, синхронизация.
- `src/db/` — инициализация SQLite и провайдер.
- `src/repositories/` — слой доступа к данным (subjects, materials, profile).
- `src/components/MarkdownContent.tsx` — рендер Markdown + LaTeX: DOM на Web, WebView на Mobile.
- `src/services/` — синхронизация по Sync-Key и работа с файловым кешем.
- `src/utils/progression.ts` — расчёт XP/уровней/streak.

## Схема БД

Таблицы создаются миграцией в `src/db/schema.ts`:
- `subjects(id, name, createdAt, updatedAt)`
- `materials(id, subjectId, type('theory'|'practice'), title, content, tags, difficulty, solved, firstSolvedAt, createdAt, updatedAt)`
- `attachments(id, materialId, name, uri, size, mimeType, createdAt)`
- `profile(id=1, level, xp, streak, lastActivity)`
- `progress(id, materialId, event, value, createdAt)`

## Ключевые фичи

- **Главная:** прогресс профиля (уровень, XP, streak), быстрые кнопки и блок «Продолжить».
- **Предметы:** создание и список предметов, внутри — вкладки «Теория/Практика», добавление записей.
- **Материал:** редактирование/просмотр Markdown+LaTeX, теги, сложность, отметка «решено», повторение, вложения с лимитами (≤25MB файл, ≤100MB на запись) и превью списка.
- **Тренировка:** случайный выбор нерешённых задач с откатом к решённым для повторения, кнопки «Решено/Пропустить».
- **XP/уровни/streak:** XP начисляется один раз при первом решении, формула `needXP = 100 + level*50`, streak растёт при активности дня.
- **Импорт/вложения:** импортируется как вложение через DocumentPicker + FileSystem, линки хранятся в БД; текстовые материалы вводятся вручную/в редакторе.
- **Синхронизация:** модуль по Sync-Key; если endpoint не задан, приложение полноценно работает офлайн.

## Защиты и UX

- Транзакции SQLite при изменениях материалов и XP.
- Лимит контента 200k символов, проверки размеров вложений.
- Мягкие ошибки (Alert) при нарушении лимитов.
- Web: рендер KaTeX/Markdown в DOM; Mobile: WebView с KaTeX.
- Код готов для дальнейшего расширения (импорт .md/.txt, расширенный поиск, реальный backend синка).
