const express = require('express');
const router = express.Router();
const controller = require('../controllers/petController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(controller.getMyPets).post(controller.createPet);
router.route('/:id').put(controller.updatePet).delete(controller.deletePet);

router.post('/:id/vaccinations', controller.addVaccination);
router.delete('/:id/vaccinations/:vaccinationId', controller.deleteVaccination);
router.post('/:id/medications', controller.addMedication);
router.delete('/:id/medications/:medicationId', controller.deleteMedication);
router.post('/:id/records', controller.addRecord);
router.delete('/:id/records/:recordId', controller.deleteRecord);

module.exports = router;
