import { app } from './app.js';
import { env } from './config/env.js';

if (!process.env.VERCEL) {
  app.listen(env.PORT, () => {
    console.log(`Tuntas API berjalan di http://localhost:${env.PORT}`);
  });
}

export default app;
