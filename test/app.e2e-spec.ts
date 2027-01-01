import request from 'supertest';

describe('Solive API E2E', () => {
    const api = request(
        process.env.TEST_API_URL ?? 'http://localhost:3001'
    );

    const chantierId = '394fa147-a432-4f6a-8d16-35946bb9248c';
    const otherChantierId = '0930f0b7-2b20-496d-891c-1a95b8158176';

    let adminToken: string;
    let chefToken: string;
    let conducteurToken: string;

    async function login(email: string): Promise<string> {
        const response = await api
            .post('/api/auth/login')
            .send({
                email,
                password: 'Test1234!'
            })
            .expect(200);

        return response.body.data.accessToken;
    }

    beforeAll(async () => {
        adminToken = await login('admin@solive.test');
        chefToken = await login('chef@solive.test');
        conducteurToken = await login('conducteur@solive.test');
    });

    describe('Health', () => {
        it('should return a healthy API', async () => {
            const response = await api
                .get('/api/health')
                .expect(200);

            expect(response.body.data.status).toBe('ok');
            expect(response.body.data.database).toBe('connected');
        });
    });

    describe('Authentication', () => {
        it('should reject an incorrect password', async () => {
            await api
                .post('/api/auth/login')
                .send({
                    email: 'admin@solive.test',
                    password: 'wrong'
                })
                .expect(401);
        });

        it('should reject an invalid email', async () => {
            await api
                .post('/api/auth/login')
                .send({
                    email: 'invalid',
                    password: 'Test1234!'
                })
                .expect(400);
        });

        it('should reject access without token', async () => {
            await api
                .get('/api/auth/me')
                .expect(401);
        });

        it('should reject an invalid token', async () => {
            await api
                .get('/api/auth/me')
                .set('Authorization', 'Bearer invalid')
                .expect(401);
        });

        it('should return the authenticated profile', async () => {
            const response = await api
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(response.body.data.role).toBe('ADMIN');
            expect(response.body.data.passwordHash).toBeUndefined();
        });
    });

    describe('Chantiers', () => {
        it('should list chantiers', async () => {
            const response = await api
                .get('/api/chantiers')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(Array.isArray(response.body.data.items)).toBe(true);
        });

        it('should paginate chantiers', async () => {
            const response = await api
                .get('/api/chantiers?page=1&limit=1')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(response.body.data.items).toHaveLength(1);
            expect(response.body.data.page).toBe(1);
        });

        it('should filter chantiers by statut', async () => {
            const response = await api
                .get('/api/chantiers?statut=EN_COURS')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            for (const chantier of response.body.data.items) {
                expect(chantier.statut).toBe('EN_COURS');
            }
        });

        it('should return one chantier', async () => {
            const response = await api
                .get(`/api/chantiers/${chantierId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(response.body.data.id).toBe(chantierId);
        });

        it('should reject an invalid UUID', async () => {
            await api
                .get('/api/chantiers/123')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(400);
        });

        it('should reject invalid pagination', async () => {
            await api
                .get('/api/chantiers?page=0')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(400);
        });

        it('should allow conducteur access', async () => {
            await api
                .get('/api/chantiers')
                .set('Authorization', `Bearer ${conducteurToken}`)
                .expect(200);
        });

        it('should restrict chef to assigned chantiers', async () => {
            const profile = await api
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${chefToken}`)
                .expect(200);

            const response = await api
                .get('/api/chantiers')
                .set('Authorization', `Bearer ${chefToken}`)
                .expect(200);

            expect(response.body.data.items.length).toBeGreaterThan(0);

            for (const chantier of response.body.data.items) {
                expect(chantier.chefChantierId)
                    .toBe(profile.body.data.id);
            }
        });

        it('should reject access to an unassigned chantier', async () => {
            await api
                .get(`/api/chantiers/${otherChantierId}`)
                .set('Authorization', `Bearer ${chefToken}`)
                .expect(404);
        });

        it('should prevent chef from creating chantiers', async () => {
            await api
                .post('/api/chantiers')
                .set('Authorization', `Bearer ${chefToken}`)
                .send({})
                .expect(403);
        });
    });

    describe('Lots', () => {
        it('should list chantier lots', async () => {
            const response = await api
                .get(`/api/chantiers/${chantierId}/lots`)
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(Array.isArray(response.body.data)).toBe(true);
        });

        it('should calculate global progress', async () => {
            const response = await api
                .get(`/api/chantiers/${chantierId}/avancement`)
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(response.body.data.avancementGlobal)
                .toBeGreaterThanOrEqual(0);

            expect(response.body.data.avancementGlobal)
                .toBeLessThanOrEqual(100);
        });

        it('should reject progress above 100', async () => {
            await api
                .post(`/api/chantiers/${chantierId}/lots`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    nom: 'Test',
                    budgetPrevu: 1000,
                    avancement: 150
                })
                .expect(400);
        });

        it('should reject negative budget', async () => {
            await api
                .post(`/api/chantiers/${chantierId}/lots`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    nom: 'Test',
                    budgetPrevu: -100,
                    avancement: 10
                })
                .expect(400);
        });
    });

    describe('Rapports', () => {
        it('should list reports', async () => {
            const response = await api
                .get(`/api/chantiers/${chantierId}/rapports`)
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(Array.isArray(response.body.data)).toBe(true);
        });

        it('should reject negative effectif', async () => {
            await api
                .post(`/api/chantiers/${chantierId}/rapports`)
                .set('Authorization', `Bearer ${chefToken}`)
                .send({
                    date: '2027-01-01',
                    meteo: 'Ensoleille',
                    effectif: -5,
                    commentaire: 'Test',
                    avancement: 20
                })
                .expect(400);
        });

        it('should reject reports from unauthorized chantier', async () => {
            await api
                .get(`/api/chantiers/${otherChantierId}/rapports`)
                .set('Authorization', `Bearer ${chefToken}`)
                .expect(404);
        });
    });

    describe('Incidents', () => {
        it('should list incidents', async () => {
            const response = await api
                .get(`/api/chantiers/${chantierId}/incidents`)
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(Array.isArray(response.body.data)).toBe(true);
        });

        it('should reject invalid incident type', async () => {
            await api
                .post(`/api/chantiers/${chantierId}/incidents`)
                .set('Authorization', `Bearer ${chefToken}`)
                .send({
                    titre: 'Test',
                    description: 'Test',
                    type: 'INVALID',
                    gravite: 'FAIBLE'
                })
                .expect(400);
        });

        it('should prevent chef from closing incidents', async () => {
            await api
                .patch('/api/incidents/f9b99a3b-2584-44bf-a906-04ea385b5274/cloture')
                .set('Authorization', `Bearer ${chefToken}`)
                .send({
                    commentaireCloture: 'Test'
                })
                .expect(403);
        });
    });

    describe('Response format', () => {
        it('should return a standardized response', async () => {
            const response = await api
                .get('/api/health')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toBeDefined();
            expect(response.body.timestamp).toBeDefined();
        });
    });
});
