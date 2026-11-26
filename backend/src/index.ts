import app from './app.js';

const PORT = process.env.PORT || 3001;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🎄 Mi Amigo Secreto API running on port ${PORT}`);
  });
}

export default app;
