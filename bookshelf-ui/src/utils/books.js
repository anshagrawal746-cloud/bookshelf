import { bookService } from '../api/services';

export async function fetchBooksByIds(bookIds) {
  const uniqueIds = [...new Set(bookIds.filter(Boolean))];
  const bookMap = {};

  await Promise.all(
    uniqueIds.map(async (id) => {
      try {
        bookMap[id] = await bookService.get(id);
      } catch {
        /* book may not exist */
      }
    })
  );

  return bookMap;
}
