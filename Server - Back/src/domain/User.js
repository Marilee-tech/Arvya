// Access rules for each role. By default, everything is forbidden.
export class User {
    #assignedPersonIds

    constructor(assignedPersonIds = []) {
        this.#assignedPersonIds = assignedPersonIds
    }

    isAssignedTo(personId) {
        return this.#assignedPersonIds.includes(Number(personId))
    }

    canRead(transmission) {
        return false
    }

    canManage(personId) {
        return false
    }
}

export class AdminUser extends User {
    canRead(transmission) {
        return true
    }

    canManage(personId) {
        return true
    }
}

export class ProfessionalUser extends User {
    canRead(transmission) {
        return this.isAssignedTo(transmission.id_personne_accompagnee)
    }

    canManage(personId) {
        return this.isAssignedTo(personId)
    }
}

export class FamilyUser extends User {
    canRead(transmission) {
        return transmission.visibilite === 'Famille'
            && this.isAssignedTo(transmission.id_personne_accompagnee)
    }
}

const userClasses = {
    Administrateur: AdminUser,
    Professionnel: ProfessionalUser,
    Famille: FamilyUser
}

export const createUser = (role, assignedPersonIds) => {
    const UserClass = userClasses[role] ?? User
    return new UserClass(assignedPersonIds)
}