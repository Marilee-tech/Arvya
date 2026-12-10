import db from '../config/db.js'

const FIELDS = `t.id_transmission, t.categorie, t.visibilite, t.titre, t.contenu,
    t.date_evenement, t.id_personne_accompagnee, t.id_utilisateur`

// Errors go up to the controller, which logs them and answers 500

const getAllTransmissions = async () => {
    const [rows] = await db.query(`SELECT ${FIELDS} FROM Transmission AS t`)
    return rows
}

const getTransmissionById = async (id) => {
    const [rows] = await db.query(
        `SELECT ${FIELDS} FROM Transmission AS t WHERE t.id_transmission = ?`,
        [id]
    )
    return rows[0]
}

const getAssignedPersonIds = async (userId) => {
    const [rows] = await db.query(
        'SELECT id_personne_accompagnee FROM Association WHERE id_utilisateur = ?',
        [userId]
    )
    return rows.map((row) => row.id_personne_accompagnee)
}

const getAssignedTransmissions = async (userId) => {
    const [rows] = await db.query(
        `SELECT ${FIELDS}
         FROM Transmission AS t
         INNER JOIN Association AS a
             ON t.id_personne_accompagnee = a.id_personne_accompagnee
         WHERE a.id_utilisateur = ?`,
        [userId]
    )
    return rows
}

const getFamilyTransmissions = async (userId) => {
    const [rows] = await db.query(
        `SELECT ${FIELDS}
         FROM Transmission AS t
         INNER JOIN Association AS a
             ON t.id_personne_accompagnee = a.id_personne_accompagnee
         WHERE t.visibilite = ? AND a.id_utilisateur = ?`,
        ['Famille', userId]
    )
    return rows
}

const createTransmission = async (category, visibility, title, content, eventDate, personId, userId) => {
    const [result] = await db.query(
        `INSERT INTO Transmission
            (categorie, visibilite, titre, contenu, date_evenement, id_personne_accompagnee, id_utilisateur)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [category, visibility, title, content, eventDate, personId, userId]
    )
    return result
}

const updateTransmission = async (id, category, visibility, title, content, eventDate, personId, userId) => {
    const [result] = await db.query(
        `UPDATE Transmission
         SET categorie = ?, visibilite = ?, titre = ?, contenu = ?, date_evenement = ?,
             id_personne_accompagnee = ?, id_utilisateur = ?
         WHERE id_transmission = ?`,
        [category, visibility, title, content, eventDate, personId, userId, id]
    )
    return result
}

const deleteTransmission = async (id) => {
    const [result] = await db.query('DELETE FROM Transmission WHERE id_transmission = ?', [id])
    return result
}

export { getAllTransmissions, getTransmissionById, getAssignedPersonIds, getAssignedTransmissions, getFamilyTransmissions, createTransmission, updateTransmission, deleteTransmission }