import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

const initialFormData = {
    company_name: '',
    role: '',
    application_link: '',
    status: 'Applied',
    applied_date: '',
    deadline: '',
    interview_date: '',
    notes: '',
}

function useApplicationActions(onChanged) {
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [saving, setSaving] = useState(false)
    const [deletingId, setDeletingId] = useState(null)
    const [selectedApplication, setSelectedApplication] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState(initialFormData)
    const [editingId, setEditingId] = useState(null)
    const busy = saving || deletingId !== null

    const dismissMessage = () => {
        setSuccess('')
        setError('')
    }

    useEffect(() => {
        if (!success && !error) {
            return
        }

        const timer = setTimeout(dismissMessage, 4000)
        return () => clearTimeout(timer)
    }, [success, error])

    const cancelDelete = () => {
        if (!busy) {
            setSelectedApplication(null)
        }
    }

    const handleChange = (event) => {
        if (busy) {
            return
        }

        const { name, value } = event.target

        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }))
    }

    const resetForm = () => {
        setFormData(initialFormData)
        setEditingId(null)
        setShowForm(false)
    }

    const handleFormToggle = () => {
        if (busy) {
            return
        }

        if (showForm) {
            resetForm()
        } else {
            setFormData(initialFormData)
            setEditingId(null)
            setShowForm(true)
        }

        dismissMessage()
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        if (busy) {
            return
        }

        const wasEditing = Boolean(editingId)

        dismissMessage()
        setSaving(true)

        const payload = Object.fromEntries(
            Object.entries(formData).filter(
                ([, value]) => value.trim() !== ''
            )
        )

        try {
            if (editingId) {
                await apiRequest(`/applications/${editingId}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload),
                })
            } else {
                await apiRequest('/applications', {
                    method: 'POST',
                    body: JSON.stringify(payload),
                })
            }

            resetForm()

            setSuccess(
                wasEditing
                    ? 'Application updated successfully.'
                    : 'Application added successfully.'
            )
        } catch (error) {
            setError(error.message)
            return
        } finally {
            setSaving(false)
        }

        onChanged()
    }

    const handleEdit = (application) => {
        if (busy) {
            return
        }

        setEditingId(application.id)

        setFormData({
            company_name: application.company_name || '',
            role: application.role || '',
            application_link: application.application_link || '',
            status: application.status || 'Applied',
            applied_date: application.applied_date
                ? String(application.applied_date).slice(0, 10)
                : '',
            deadline: application.deadline
                ? String(application.deadline).slice(0, 10)
                : '',
            interview_date: application.interview_date
                ? String(application.interview_date).slice(0, 10)
                : '',
            notes: application.notes || '',
        })

        setShowForm(true)
        dismissMessage()

        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        })
    }

    const handleDelete = (application) => {
        if (busy) {
            return
        }

        setSelectedApplication(application)
    }

    const confirmDelete = async () => {
        if (!selectedApplication || busy) {
            return
        }

        const application = selectedApplication

        dismissMessage()
        setDeletingId(application.id)

        try {
            await apiRequest(`/applications/${application.id}`, {
                method: 'DELETE',
            })

            if (editingId === application.id) {
                resetForm()
            }

            setSuccess('Application deleted successfully.')
        } catch (error) {
            setError(error.message)
            return
        } finally {
            setSelectedApplication(null)
            setDeletingId(null)
        }

        onChanged()
    }

    return {
        error,
        success,
        dismissMessage,
        showForm,
        formData,
        isEditing: Boolean(editingId),
        saving,
        handleChange,
        handleFormToggle,
        handleSubmit,
        handleEdit,
        selectedApplication,
        deletingId,
        handleDelete,
        cancelDelete,
        confirmDelete,
    }
}

export default useApplicationActions
