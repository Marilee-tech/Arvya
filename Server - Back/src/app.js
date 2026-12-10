import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser'
import db from './config/db.js';
import userRoutes from './routes/userRoutes.js'
import patientRoutes from './routes/patientRoutes.js'
import contactRoutes from './routes/contactRoutes.js'
import associationRoutes from './routes/associationRoutes.js'
import transmissionRoutes from './routes/transmissionRoutes.js'
import rendezvousRoutes from './routes/rendezvousRoutes.js'
import authRoutes from './routes/authRoutes.js'

const app = express()

// =====================================
// CORS
// =====================================

// Autorise le Frontend React à communiquer
// avec notre Backend.
//
// credentials: true autorise notamment
// l'envoi et la réception des cookies.
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'

app.use(cors({
    origin: FRONTEND_URL,
    credentials: true
}))

// CSRF protection: refuse changes coming from another website
app.use((req, res, next) => {
    const isReadOnly = ['GET', 'HEAD', 'OPTIONS'].includes(req.method)
    const origin = req.get('origin')

    if (!isReadOnly && origin && origin !== FRONTEND_URL) {
        return res.status(403).json({ message: 'Origine non autorisée' })
    }

    next()
})
app.use(express.json())
app.use(cookieParser())

app.get('/', (req, res) => {
    res.json({
        message: 'API ARVYA fonctionne'
    })
})

app.use('/users', userRoutes)
app.use('/patients', patientRoutes)
app.use('/contacts', contactRoutes)
app.use('/associations', associationRoutes)
app.use('/transmissions', transmissionRoutes)
app.use('/rendezvous', rendezvousRoutes)
app.use('/auth', authRoutes)

const PORT = process.env.PORT || 3000

async function startServer() {
    try {
        await db.query('SELECT 1')
        console.log('Connexion MySQL réussie ✅')

        app.listen(PORT, () => {
            console.log(`Serveur ARVYA lancé sur le port ${PORT} 🚀`)
        })
    } catch (error) {
        console.error('Erreur de connexion à MySQL :', error.message)
    }
}

startServer()

