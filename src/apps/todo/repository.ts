import { pool } from '../../../db';

export interface Todo {
    id: number;
    title: string;
    isCompleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const columns = `
    id,
    title,
    is_completed AS "isCompleted",
    created_at AS "createdAt",
    updated_at AS "updatedAt"
`;

export async function getTodos(): Promise<Todo[]> {
    const result = await pool.query<Todo>(
        `SELECT ${columns}
         FROM todo_tasks
         ORDER BY id DESC`
    );

    return result.rows;
}

export async function createTodo(title: string): Promise<Todo> {
    const result = await pool.query<Todo>(
        `INSERT INTO todo_tasks (title)
         VALUES ($1)
         RETURNING ${columns}`,
        [title]
    );

    return result.rows[0];
}

export async function updateTodo(
    id: number,
    isCompleted: boolean
): Promise<Todo | null> {
    const result = await pool.query<Todo>(
        `UPDATE todo_tasks
         SET is_completed = $1,
             updated_at = NOW()
         WHERE id = $2
         RETURNING ${columns}`,
        [isCompleted, id]
    );

    return result.rows[0] ?? null;
}

export async function deleteTodo(id: number): Promise<boolean> {
    const result = await pool.query(
        'DELETE FROM todo_tasks WHERE id = $1',
        [id]
    );

    return (result.rowCount ?? 0) > 0;
}
