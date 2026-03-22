import Dexie from 'dexie';

export const db = new Dexie('DentalOS');

// Define Schema
db.version(1).stores({
    patients: 'id, name, phone, totalOutstanding, lastVisitDate',
    treatments: 'id, patientId, status, remainingAmount',
    visits: 'id, treatmentId, visitDate',
    recalls: 'id, patientId, recallDate, status',
    users: 'id, username, password, role',
    templates: 'id, name, content, createdAt'
});

// Hooks for Financial Rules
db.visits.hook('creating', async function (primKey, obj, transaction) {
    // We need to fetch the treatment and update its totalPaid / remainingAmount
    // Because 'creating' hook does not support awaiting complex transaction updates reliably in dexie 3 without caveats,
    // we will handle financial logic in service layers instead of raw dexie hooks to ensure atomic correctness.
});

// Service layer for Database Operations
export const dbService = {
    // Patients
    async addPatient(data) {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        return db.patients.add({
            id,
            ...data,
            totalOutstanding: 0,
            lastVisitDate: null,
            createdAt: now,
            updatedAt: now,
        });
    },

    async getPatient(id) {
        return db.patients.get(id);
    },

    // Treatments
    async addTreatment(data) {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();

        // Add treatment
        await db.treatments.add({
            id,
            patientId: data.patientId,
            treatmentName: data.treatmentName,
            totalAmount: data.totalAmount,
            startDate: data.startDate || now,
            status: 'Ongoing',
            totalPaid: 0,
            remainingAmount: data.totalAmount,
            createdAt: now,
        });

        // Update patient outstanding
        await this.recalculatePatientOutstanding(data.patientId);
        return id;
    },

    // Visits
    async addVisit(data) {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();

        return db.transaction('rw', db.patients, db.treatments, db.visits, async () => {
            const treatment = await db.treatments.get(data.treatmentId);
            if (!treatment) throw new Error('Treatment not found');

            if (data.amountSubmitted > treatment.remainingAmount) {
                throw new Error('Amount submitted exceeds remaining amount');
            }

            const remainingAfterVisit = treatment.remainingAmount - data.amountSubmitted;

            await db.visits.add({
                id,
                treatmentId: data.treatmentId,
                visitDate: data.visitDate || now,
                amountSubmitted: data.amountSubmitted,
                notes: data.notes || '',
                remainingAfterVisit,
                createdAt: now,
            });

            // Update Treatment
            const newTotalPaid = treatment.totalPaid + data.amountSubmitted;
            await db.treatments.update(data.treatmentId, {
                totalPaid: newTotalPaid,
                remainingAmount: remainingAfterVisit,
            });

            // Update Patient Outstanding and Last Visit
            await this.recalculatePatientOutstanding(treatment.patientId);
            await db.patients.update(treatment.patientId, {
                lastVisitDate: data.visitDate || now,
            });

            return id;
        });
    },

    // Recalls
    async addRecall(data) {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        return db.recalls.add({
            id,
            patientId: data.patientId,
            recallDate: data.recallDate,
            reason: data.reason || 'General Follow-up',
            status: 'Pending',
            createdAt: now,
            updatedAt: now
        });
    },

    async updateRecallStatus(id, status) {
        return db.recalls.update(id, {
            status,
            updatedAt: new Date().toISOString()
        });
    },

    async getPatientRecalls(patientId) {
        return db.recalls.where({ patientId }).reverse().sortBy('recallDate');
    },

    // Users
    async addUser(data) {
        const id = crypto.randomUUID();
        return db.users.add({
            id,
            ...data
        });
    },

    async getUsers() {
        return db.users.toArray();
    },

    async login(username, password) {
        const user = await db.users.where({ username, password }).first();
        return user || null;
    },

    async seedUsers() {
        const count = await db.users.count();
        if (count === 0) {
            await this.addUser({ username: 'admin', password: 'password123', role: 'admin' });
            await this.addUser({ username: 'user', password: 'user123', role: 'user' });
        }
    },

    // Recalulations
    async recalculatePatientOutstanding(patientId) {
        const treatments = await db.treatments.where({ patientId }).toArray();
        const totalOutstanding = treatments.reduce((sum, t) => sum + t.remainingAmount, 0);
        await db.patients.update(patientId, { totalOutstanding, updatedAt: new Date().toISOString() });
        return totalOutstanding;
    },

    // Templates
    async addTemplate(name, content) {
        const id = crypto.randomUUID();
        return db.templates.add({
            id,
            name,
            content,
            createdAt: new Date().toISOString()
        });
    },

    async getTemplates() {
        return db.templates.orderBy('createdAt').reverse().toArray();
    },

    async deleteTemplate(id) {
        return db.templates.delete(id);
    },

    async seedTemplates() {
        const count = await db.templates.count();
        if (count === 0) {
            await this.addTemplate('Standard Reminder', "Hello [Name], this is a reminder from Nura Dental OS regarding your clinical appointment.");
            await this.addTemplate('Payment Follow-up', "Greetings [Name], our records show an outstanding balance of $[Balance] in your surgical ledger. Please contact us at [Phone] for reconciliation.");
            await this.addTemplate('Post-Op Care', "Hi [Name], we hope your recovery is progressing well after your visit on [LastVisit].");
        }
    },

    // Backup and Restore
    async exportDB() {
        const data = {
            patients: await db.patients.toArray(),
            treatments: await db.treatments.toArray(),
            visits: await db.visits.toArray(),
            recalls: await db.recalls.toArray(),
            metadata: {
                version: 1,
                exportedAt: new Date().toISOString()
            }
        };
        return JSON.stringify(data, null, 2);
    },

    async restoreDB(jsonString) {
        const data = JSON.parse(jsonString);
        if (!data.metadata || !data.patients) throw new Error('Invalid JSON backup');

        return db.transaction('rw', db.patients, db.treatments, db.visits, db.recalls, async () => {
            await db.patients.clear();
            await db.treatments.clear();
            await db.visits.clear();
            await db.recalls.clear();

            if (data.patients.length) await db.patients.bulkAdd(data.patients);
            if (data.treatments.length) await db.treatments.bulkAdd(data.treatments);
            if (data.visits.length) await db.visits.bulkAdd(data.visits);
            if (data.recalls.length) await db.recalls.bulkAdd(data.recalls);
        });
    }
};
