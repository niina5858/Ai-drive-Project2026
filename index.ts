import express, {
    Request,
    Response,
    NextFunction
} from 'express';
import path from 'path';
import { pool } from './db';
import todoRouter from './src/apps/todo/routes';

const app = express();
const port: number = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), 'public')));

// EJS
app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'views'));

// Existing home page
app.get('/', (req: Request, res: Response): void => {
    res.send('テスト！２');
});

// Existing database check
app.get('/api/db-check', async (_req, res) => {
    try {
        const result = await pool.query(
            'SELECT 1 AS connection_test'
        );

        res.json({
            status: 'ok',
            database:
                result.rows[0].connection_test === 1
                    ? 'connected'
                    : 'error'
        });
    } catch (error) {
        console.error('DB接続確認に失敗しました', error);

        res.status(503).json({
            status: 'error',
            database: 'unavailable'
        });
    }
});

// TODO page
app.get('/todo', (_req, res) => {
    res.render('todo/index');
});

// TODO REST API
app.use('/api/v1/todos', todoRouter);

// Error handling
app.use((
    error: unknown,
    _req: Request,
    res: Response,
    next: NextFunction
): void => {
    if (res.headersSent) {
        next(error);
        return;
    }

    const err = error as {
        type?: string;
        status?: number;
    };

    if (err.type === 'entity.parse.failed') {
        res.status(400).json({
            error: {
                code: 'BAD_REQUEST',
                message: 'JSONの形式が正しくありません'
            }
        });
        return;
    }

    if (err.type === 'entity.too.large') {
        res.status(413).json({
            error: {
                code: 'PAYLOAD_TOO_LARGE',
                message: 'リクエストが大きすぎます'
            }
        });
        return;
    }

    console.error('Server error:', error);

    res.status(500).json({
        error: {
            code: 'INTERNAL_ERROR',
            message: 'サーバー内部エラーが発生しました'
        }
    });
});

app.listen(port, (): void => {
    console.log(`Server started: http://localhost:${port}`);
});

export default app;
