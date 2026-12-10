import { getAllTransmissions, getTransmissionById, getFamilyTransmissions, getAssignedTransmissions, getAssignedPersonIds, createTransmission, updateTransmission, deleteTransmission } from '../models/transmissions.model.js'
import { createUser } from '../domain/User.js'

// The identity comes from the verified token, never from req.body
const loadUser = async (req) =>
    createUser(req.user.role, await getAssignedPersonIds(req.user.id))

const sendError = (res, error, message) => {
    console.error(error)
    res.status(500).json({ message })
}

const getTransmissions = async (req, res) => {
    try {
        let transmissions

        if (req.user.role === 'Administrateur') {
            transmissions = await getAllTransmissions()
        } else if (req.user.role === 'Professionnel') {
            transmissions = await getAssignedTransmissions(req.user.id)
        } else {
            transmissions = await getFamilyTransmissions(req.user.id)
        }

        res.status(200).json(transmissions)
    } catch (error) {
        sendError(res, error, 'Erreur lors de la récupération des transmissions')
    }
}

const getTransmission = async (req, res) => {
    try {
        const transmission = await getTransmissionById(req.params.id)
        const user = await loadUser(req)

        if (!transmission || !user.canRead(transmission)) {
            return res.status(404).json({ message: 'Transmission non trouvée ou accès refusé' })
        }

        res.status(200).json(transmission)
    } catch (error) {
        sendError(res, error, 'Erreur serveur')
    }
}

const createNewTransmission = async (req, res) => {
    try {
        const { categorie, visibilite, titre, contenu, dateEvenement, idPersonneAccompagnee } = req.body

        if (!titre || !contenu || !idPersonneAccompagnee) {
            return res.status(400).json({ message: 'Champs obligatoires manquants' })
        }

        const user = await loadUser(req)

        if (!user.canManage(idPersonneAccompagnee)) {
            return res.status(403).json({ message: 'Accès refusé' })
        }

        const result = await createTransmission(categorie, visibilite, titre, contenu, dateEvenement, idPersonneAccompagnee, req.user.id)

        res.status(201).json({
            message: 'Transmission créée avec succès',
            id_transmission: result.insertId
        })
    } catch (error) {
        sendError(res, error, 'Erreur lors de la création de la transmission')
    }
}

const updateOneTransmission = async (req, res) => {
    try {
        const { categorie, visibilite, titre, contenu, dateEvenement } = req.body

        if (!titre || !contenu) {
            return res.status(400).json({ message: 'Champs obligatoires manquants' })
        }

        const transmission = await getTransmissionById(req.params.id)

        if (!transmission) {
            return res.status(404).json({ message: 'Transmission non trouvée' })
        }

        const user = await loadUser(req)

        if (!user.canManage(transmission.id_personne_accompagnee)) {
            return res.status(403).json({ message: 'Accès refusé' })
        }

        // The author and the person never change
        await updateTransmission(req.params.id, categorie, visibilite, titre, contenu, dateEvenement, transmission.id_personne_accompagnee, transmission.id_utilisateur)

        res.status(200).json({ message: 'Transmission modifiée avec succès' })
    } catch (error) {
        sendError(res, error, 'Erreur lors de la modification de la transmission')
    }
}

const deleteOneTransmission = async (req, res) => {
    try {
        const transmission = await getTransmissionById(req.params.id)

        if (!transmission) {
            return res.status(404).json({ message: 'Transmission non trouvée' })
        }

        const user = await loadUser(req)

        if (!user.canManage(transmission.id_personne_accompagnee)) {
            return res.status(403).json({ message: 'Accès refusé' })
        }

        await deleteTransmission(req.params.id)

        res.status(200).json({ message: 'Transmission supprimée avec succès' })
    } catch (error) {
        sendError(res, error, 'Erreur lors de la suppression de la transmission')
    }
}

export { getTransmissions, getTransmission, createNewTransmission, updateOneTransmission, deleteOneTransmission }