import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { userService } from "../../api/services";
import { getErrorMessage } from "../../api/axios";

import Input, { Select } from "../../components/common/Input";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorMessage from "../../components/common/ErrorMessage";

import { ROLES } from "../../utils/constants";
import { formatDate } from "../../utils/formatters";

import styles from "./AdminPages.module.css";

export default function UserManagementPage() {

    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);

    const [search, setSearch] = useState("");

    const [page, setPage] = useState(0);

    const [totalPages, setTotalPages] = useState(0);

    const loadUsers = async (pageNo = 0) => {

        setLoading(true);

        setError(null);

        try {

            const response = await userService.getAllUsers({

                page: pageNo,

                size: 10

            });

            setUsers(response.content);

            setPage(response.number);

            setTotalPages(response.totalPages);

        } catch (err) {

            setError(getErrorMessage(err));

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        loadUsers();

    }, []);

    const filteredUsers = useMemo(() => {

        if (!search.trim()) {

            return users;

        }

        const keyword = search.toLowerCase();

        return users.filter(user =>

            user.name?.toLowerCase().includes(keyword)

            ||

            user.email?.toLowerCase().includes(keyword)

        );

    }, [users, search]);

    const handleRoleChange = async (userId, role) => {

        try {

            const updatedUser = await userService.changeRole(

                userId,

                role

            );

            setUsers(prev =>

                prev.map(user =>

                    user.id === updatedUser.id

                        ? updatedUser

                        : user

                )

            );

            toast.success("Role updated successfully.");

        } catch (err) {

            toast.error(getErrorMessage(err));

        }

    };

    const handleStatus = async (user) => {

        try {

            if (user.enabled) {

                await userService.disableUser(user.id);

            } else {

                await userService.enableUser(user.id);

            }

            setUsers(prev =>

                prev.map(item =>

                    item.id === user.id

                        ? {

                            ...item,

                            enabled: !item.enabled

                        }

                        : item

                )

            );

            toast.success("User updated.");

        } catch (err) {

            toast.error(getErrorMessage(err));

        }

    };

    if (loading) {

        return <LoadingSpinner fullPage />;

    }

    if (error) {

    return (

        <div className="container page">

            <ErrorMessage
                message={error}
                onRetry={() => loadUsers()}
            />

        </div>

    );

}

  return (
        <div className={`page container ${styles.page}`}>

            <div className={styles.header}>

                <div>

                    <h1 className="pageTitle">
                        User Management
                    </h1>

                    <p className="pageSubtitle">
                        Manage all registered users
                    </p>

                </div>

                <Input
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={(e) =>
                        setSearch(e.target.value)
                    }
                />

            </div>

            <div className={styles.tableCard}>

                <table className={styles.userTable}>

                    <thead>

                        <tr>

                            <th>User</th>

                            <th>Email</th>

                            <th>Phone</th>

                            <th>Location</th>

                            <th>Role</th>

                            <th>Status</th>

                            <th>Joined</th>

                            <th>Action</th>

                        </tr>

                    </thead>

                    <tbody>

                        {filteredUsers.length === 0 && (

                            <tr>

                                <td
                                    colSpan="8"
                                    className={styles.empty}
                                >

                                    No users found

                                </td>

                            </tr>

                        )}

                        {filteredUsers.map(user => (

                            <tr key={user.id}>

                                <td>

                                    <div className={styles.userInfo}>

                                        <div className={styles.avatar}>

                                            {user.name?.charAt(0)?.toUpperCase()}

                                        </div>

                                        <div>

                                            <div className={styles.name}>

                                                {user.name}

                                            </div>

                                            <small>

                                                #{user.id}

                                            </small>

                                        </div>

                                    </div>

                                </td>

                                <td>

                                    {user.email}

                                </td>

                                <td>

                                    {user.phone || "-"}

                                </td>

                                <td>

                                    {user.location || "-"}

                                </td>

                                <td>

                                    <Select
                                        value={user.role}
                                        onChange={(e) =>
                                            handleRoleChange(
                                                user.id,
                                                e.target.value
                                            )
                                        }
                                    >

                                        {Object.values(
                                            ROLES
                                        ).map(role => (

                                            <option
                                                key={role}
                                                value={role}
                                            >

                                                {role}

                                            </option>

                                        ))}

                                    </Select>

                                </td>

                                <td>

                                    <span
                                        className={
                                            user.enabled
                                                ? styles.active
                                                : styles.disabled
                                        }
                                    >

                                        {user.enabled
                                            ? "Active"
                                            : "Disabled"}

                                    </span>

                                </td>

                                <td>

                                    {formatDate(
                                        user.createdAt
                                    )}

                                </td>

                                <td>

                                    <Button
                                        size="sm"
                                        variant={
                                            user.enabled
                                                ? "danger"
                                                : "primary"
                                        }
                                        onClick={() =>
                                            handleStatus(user)
                                        }
                                    >

                                        {user.enabled
                                            ? "Disable"
                                            : "Enable"}

                                    </Button>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            <div className={styles.pagination}>

                <Button
                    size="sm"
                    disabled={page === 0}
                    onClick={() =>
                        loadUsers(page - 1)
                    }
                >

                    Previous

                </Button>

                <span>

                    Page {page + 1} of {totalPages}

                </span>

                <Button
                    size="sm"
                    disabled={
                        page >= totalPages - 1
                    }
                    onClick={() =>
                        loadUsers(page + 1)
                    }
                >

                    Next

                </Button>

            </div>

        </div>
    );

}