import { Router, Response } from 'express';
import {
    getTodos,
    createTodo,
    updateTodo,
    deleteTodo
} from './repository';

const router = Router();

function sendError(
    res: Response,
    status: number,
    code: string,
    message: string
): void {
    res.status(status).json({
        error: { code, message }
    });
}

function handleError(res: Response, error: unknown): void {
    console.error('TODO API error:', error);

    const code = (error as { code?: string })?.code ?? '';

    if (
        code.startsWith('08') ||
        ['ECONNREFUSED', 'ETIMEDOUT', 'ECONNRESET', '57P01'].includes(code)
    ) {
        sendError(res, 503, 'DATABASE_UNAVAILABLE',
            'データベースを利用できません');
        return;
    }

    sendError(res, 500, 'INTERNAL_ERROR',
        'サーバー内部エラーが発生しました');
}

function parseId(value: string): number | null {
    if (!/^[1-9]\d*$/.test(value)) {
        return null;
    }

    const id = Number(value);

    return Number.isSafeInteger(id) && id <= 2147483647
        ? id
        : null;
}

// TODO一覧取得
router.get('/', async (_req, res) => {
    try {
        const todos = await getTodos();
        res.status(200).json({ data: todos });
    } catch (error) {
        handleError(res, error);
    }
});

// TODO新規登録
router.post('/', async (req, res) => {
    const title = req.body?.title;

    if (typeof title !== 'string') {
        sendError(res, 422, 'VALIDATION_ERROR',
            'タイトルは文字列で入力してください');
        return;
    }

    const trimmedTitle = title.trim();

    if (trimmedTitle.length < 1 || trimmedTitle.length > 100) {
        sendError(res, 422, 'VALIDATION_ERROR',
            'タイトルは1文字以上100文字以下で入力してください');
        return;
    }

    try {
        const todo = await createTodo(trimmedTitle);
        res.status(201).json({ data: todo });
    } catch (error) {
        handleError(res, error);
    }
});

// TODO完了状態更新
router.patch('/:id', async (req, res) => {
    const id = parseId(req.params.id);
    const isCompleted = req.body?.isCompleted;

    if (id === null) {
        sendError(res, 422, 'VALIDATION_ERROR',
            'IDが正しくありません');
        return;
    }

    if (typeof isCompleted !== 'boolean') {
        sendError(res, 422, 'VALIDATION_ERROR',
            'isCompletedはboolean型で指定してください');
        return;
    }

    try {
        const todo = await updateTodo(id, isCompleted);

        if (!todo) {
            sendError(res, 404, 'NOT_FOUND',
                'TODOが見つかりません');
            return;
        }

        res.status(200).json({ data: todo });
    } catch (error) {
        handleError(res, error);
    }
});

// TODO削除
router.delete('/:id', async (req, res) => {
    const id = parseId(req.params.id);

    if (id === null) {
        sendError(res, 422, 'VALIDATION_ERROR',
            'IDが正しくありません');
        return;
    }

    try {
        const deleted = await deleteTodo(id);

        if (!deleted) {
            sendError(res, 404, 'NOT_FOUND',
                'TODOが見つかりません');
            return;
        }

        res.status(204).send();
    } catch (error) {
        handleError(res, error);
    }
});

export default router;
