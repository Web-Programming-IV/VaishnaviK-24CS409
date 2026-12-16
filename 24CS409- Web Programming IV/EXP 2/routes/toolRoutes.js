const express = require('express')
const {
  createTool,
  getAllTools,
  getToolsByCategory,
  getToolById,
  updateTool,
  deleteTool,
} = require('../controllers/toolController')

const router = express.Router()

router.post('/', createTool)
router.get('/', getAllTools)
router.get('/category/:category', getToolsByCategory)
router.get('/:id', getToolById)
router.put('/:id', updateTool)
router.delete('/:id', deleteTool)

module.exports = router
