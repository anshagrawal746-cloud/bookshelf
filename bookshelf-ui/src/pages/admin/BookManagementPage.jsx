import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { bookService, categoryService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import Input, { TextArea, Select } from '../../components/common/Input';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import Pagination from '../../components/common/Pagination';
import styles from './AdminPages.module.css';

const emptyBook = {
  title: '',
  author: '',
  isbn: '',
  publisher: '',
  description: '',
  msrp: '',
  publicationYear: '',
  language: 'English',
  imageUrl: '',
  pageCount: '',
  categoryId: '',
};

export default function BookManagementPage() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyBook);
  const [importIsbn, setImportIsbn] = useState('');
  const [importCategoryId, setImportCategoryId] = useState('');

  const load = async (p = 0) => {
    setLoading(true);
    try {
      const [booksData, categoriesData] = await Promise.all([
        bookService.list({ page: p, size: 10 }),
        categoryService.getAll(),
      ]);
      setBooks(booksData.content || []);
      setTotalPages(booksData.totalPages || 0);
      setCategories(categoriesData);
      setPage(p);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      categoryId: Number(form.categoryId),
      msrp: form.msrp ? Number(form.msrp) : undefined,
      publicationYear: form.publicationYear ? Number(form.publicationYear) : undefined,
      pageCount: form.pageCount ? Number(form.pageCount) : undefined,
    };

    try {
      if (editingId) {
        await bookService.update(editingId, payload);
        toast.success('Book updated');
      } else {
        await bookService.create(payload);
        toast.success('Book created');
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyBook);
      load(page);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleEdit = (book) => {
    setForm({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      publisher: book.publisher || '',
      description: book.description || '',
      msrp: book.msrp?.toString() || '',
      publicationYear: book.publicationYear?.toString() || '',
      language: book.language || 'English',
      imageUrl: book.imageUrl || '',
      pageCount: book.pageCount?.toString() || '',
      categoryId: book.categoryId?.toString() || '',
    });
    setEditingId(book.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this book?')) return;
    try {
      await bookService.delete(id);
      toast.success('Book deleted');
      load(page);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    try {
      await bookService.importByIsbn({
        isbn: importIsbn,
        categoryId: Number(importCategoryId),
      });
      toast.success('Book imported');
      setImportIsbn('');
      load(page);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className={`page container ${styles.page}`}>
      <div className={styles.header}>
        <div>
          <h1 className="pageTitle">Book Management</h1>
          <p className="pageSubtitle">Manage the book catalog</p>
        </div>
        <Button onClick={() => { setShowForm(true); setEditingId(null); setForm(emptyBook); }}>
          Add Book
        </Button>
      </div>

      <form onSubmit={handleImport} className={styles.importForm}>
        <Input
          label="Import by ISBN"
          value={importIsbn}
          onChange={(e) => setImportIsbn(e.target.value)}
          placeholder="978..."
        />
        <Select
          label="Category"
          value={importCategoryId}
          onChange={(e) => setImportCategoryId(e.target.value)}
          required
        >
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
        <Button type="submit">Import</Button>
      </form>

      {showForm && (
        <form onSubmit={handleSubmit} className={styles.bookForm}>
          <h2>{editingId ? 'Edit Book' : 'Add Book'}</h2>
          <div className={styles.formGrid}>
            <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <Input label="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            <Input label="ISBN" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} />
            <Input label="Publisher" value={form.publisher} onChange={(e) => setForm({ ...form, publisher: e.target.value })} />
            <Select label="Category" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
            <Input label="MSRP" type="number" value={form.msrp} onChange={(e) => setForm({ ...form, msrp: e.target.value })} />
            <Input label="Year" type="number" value={form.publicationYear} onChange={(e) => setForm({ ...form, publicationYear: e.target.value })} />
            <Input label="Pages" type="number" value={form.pageCount} onChange={(e) => setForm({ ...form, pageCount: e.target.value })} />
            <Input label="Language" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} />
            <Input label="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          </div>
          <TextArea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className={styles.formActions}>
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit">{editingId ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      )}

      {loading && <LoadingSpinner fullPage />}
      {error && <ErrorMessage message={error} onRetry={() => load(page)} />}
      {!loading && !error && (
        <>
          <div className={styles.table}>
            <div className={styles.tableHeader}>
              <span>Title</span>
              <span>Author</span>
              <span>ISBN</span>
              <span>Actions</span>
            </div>
            {books.map((book) => (
              <div key={book.id} className={styles.row}>
                <span>{book.title}</span>
                <span>{book.author || '—'}</span>
                <span>{book.isbn || '—'}</span>
                <div className={styles.rowActions}>
                  <button type="button" onClick={() => handleEdit(book)}>Edit</button>
                  <button type="button" className={styles.deleteBtn} onClick={() => handleDelete(book.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={load} />
        </>
      )}
    </div>
  );
}
