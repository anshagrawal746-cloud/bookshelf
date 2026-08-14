import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { categoryService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import Input, { TextArea } from '../../components/common/Input';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import styles from './AdminPages.module.css';

const emptyCategory = {
  name: '',
  description: '',
};

export default function CategoryManagementPage() {

  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);

  const [showForm, setShowForm] = useState(false);

  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(emptyCategory);

  const load = async () => {

    setLoading(true);

    try {

      const data = await categoryService.getAll();

      setCategories(data);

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

    try {

      if (editingId) {

        await categoryService.update(
          editingId,
          form
        );

        toast.success("Category updated");

      } else {

        await categoryService.create(form);

        toast.success("Category created");

      }

      setForm(emptyCategory);

      setEditingId(null);

      setShowForm(false);

      load();

    } catch (err) {

      toast.error(getErrorMessage(err));

    }

  };

  const handleEdit = (category) => {

    setEditingId(category.id);

    setShowForm(true);

    setForm({

      name: category.name,

      description: category.description || '',

    });

  };

  const handleDelete = async (id) => {

    if (!window.confirm(
"Delete this category?\n\nThis cannot be undone."
)) {

      return;

    }

    try {

      await categoryService.delete(id);

      toast.success("Category deleted");

      load();

    } catch (err) {

      toast.error(getErrorMessage(err));

    }

  };
    return (
    <div className={`page container ${styles.page}`}>

      <div className={styles.header}>

        <div>

          <h1 className="pageTitle">
            Category Management
          </h1>

          <p className="pageSubtitle">
            Create, edit and manage book categories
          </p>

        </div>

        <Button
          onClick={() => {

            setShowForm(true);

            setEditingId(null);

            setForm(emptyCategory);

          }}
        >
          Add Category
        </Button>

      </div>

      {showForm && (

        <form
  onSubmit={handleSubmit}
  className={styles.tableCard}
  style={{
    padding: "24px",
    marginBottom: "24px"
  }}
>

          <h2>

            {editingId
              ? "Edit Category"
              : "Create Category"}

          </h2>

          <div className={styles.formGrid}>

            <Input
              label="Category Name"
              required
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
            />

          </div>

          <TextArea
            label="Description"
            rows={4}
            value={form.description}
            onChange={(e) =>
              setForm({
                ...form,
                description: e.target.value,
              })
            }
          />

          <div className={styles.formActions}>

            <Button
              type="button"
              variant="secondary"
              onClick={() => {

                setShowForm(false);

                setEditingId(null);

                setForm(emptyCategory);

              }}
            >
              Cancel
            </Button>

            <Button type="submit">

              {editingId
                ? "Update Category"
                : "Create Category"}

            </Button>

          </div>

        </form>

      )}

      {loading && (

        <LoadingSpinner fullPage />

      )}

      {error && (

        <ErrorMessage
          message={error}
          onRetry={load}
        />

      )}

      {!loading && !error && (

  <div className={styles.tableCard}>

    <table className={styles.userTable}>

      <thead>
        <tr>
          <th>Name</th>
          <th>Description</th>
          <th>Actions</th>
        </tr>
      </thead>

      <tbody>

        {categories.length === 0 && (

          <tr>

            <td
              colSpan="3"
              className={styles.empty}
            >
              No categories found
            </td>

          </tr>

        )}

        {categories.map(category => (

          <tr key={category.id}>

            <td>

              <strong>

                {category.name}

              </strong>

            </td>

            <td>

              {category.description || "-"}

            </td>

            <td>

              <div
                style={{
                  display: "flex",
                  gap: "10px"
                }}
              >

                <Button
                  size="sm"
                  onClick={() => handleEdit(category)}
                >
                  Edit
                </Button>

                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(category.id)}
                >
                  Delete
                </Button>

              </div>

            </td>

          </tr>

        ))}

      </tbody>

    </table>

  </div>

)}

    </div>

  );

}