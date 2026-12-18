INSERT INTO users (email, display_name)
VALUES
  ('anna@example.com', 'Анна'),
  ('boris@example.com', 'Борис'),
  ('vera@example.com', 'Вера');

INSERT INTO posts (title, body, author_id)
VALUES
  ('Первый пост', 'Привет, микроблог!', (SELECT id FROM users WHERE email = 'anna@example.com')),
  ('Заметки про Express', 'Express позволяет собрать сервер за несколько строк.', (SELECT id FROM users WHERE email = 'boris@example.com')),
  ('Как устроен PostgreSQL', 'Внешние ключи и каскадное удаление экономят много кода.', (SELECT id FROM users WHERE email = 'vera@example.com')),
  ('Слои приложения', 'Роуты, контроллеры, сервисы и репозитории делят ответственность.', (SELECT id FROM users WHERE email = 'anna@example.com')),
  ('Проверка входных данных', 'Валидация защищает сервер от некорректных запросов.', (SELECT id FROM users WHERE email = 'boris@example.com'));

INSERT INTO comments (post_id, author_id, body)
VALUES
  ((SELECT id FROM posts WHERE title = 'Первый пост'), (SELECT id FROM users WHERE email = 'boris@example.com'), 'Отличный пост!'),
  ((SELECT id FROM posts WHERE title = 'Первый пост'), (SELECT id FROM users WHERE email = 'vera@example.com'), 'Жду продолжения'),
  ((SELECT id FROM posts WHERE title = 'Заметки про Express'), (SELECT id FROM users WHERE email = 'anna@example.com'), 'Полезные заметки'),
  ((SELECT id FROM posts WHERE title = 'Слои приложения'), (SELECT id FROM users WHERE email = 'vera@example.com'), 'Хорошо объяснено'),
  ((SELECT id FROM posts WHERE title = 'Проверка входных данных'), (SELECT id FROM users WHERE email = 'anna@example.com'), 'Согласна');
