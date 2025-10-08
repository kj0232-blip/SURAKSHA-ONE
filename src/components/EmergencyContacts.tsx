import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Phone, User, AlertTriangle, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from 'react-i18next';
import { emergencyService, EmergencyContact } from '@/services/EmergencyService';
import { toast } from '@/components/ui/sonner';

interface EmergencyContactsProps {
    className?: string;
}

export const EmergencyContacts: React.FC<EmergencyContactsProps> = ({ className }) => {
    const { t } = useTranslation();
    const [contacts, setContacts] = useState<EmergencyContact[]>([]);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [editingContact, setEditingContact] = useState<EmergencyContact | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        relationship: ''
    });

    const relationshipOptions = [
        { value: 'family', label: 'Family Member' },
        { value: 'friend', label: 'Friend' },
        { value: 'colleague', label: 'Colleague' },
        { value: 'neighbor', label: 'Neighbor' },
        { value: 'doctor', label: 'Doctor/Medical' },
        { value: 'other', label: 'Other' }
    ];

    // Load contacts on mount
    useEffect(() => {
        loadContacts();
    }, []);

    const loadContacts = () => {
        const allContacts = emergencyService.getEmergencyContacts();
        setContacts(allContacts);
    };

    const handleOpenAddDialog = () => {
        setFormData({ name: '', phone: '', relationship: '' });
        setEditingContact(null);
        setShowAddDialog(true);
    };

    const handleEditContact = (contact: EmergencyContact) => {
        setFormData({
            name: contact.name,
            phone: contact.phone,
            relationship: contact.relationship
        });
        setEditingContact(contact);
        setShowAddDialog(true);
    };

    const handleSaveContact = () => {
        if (!formData.name.trim() || !formData.phone.trim() || !formData.relationship) {
            toast.error('Validation Error', {
                description: 'Please fill in all fields.'
            });
            return;
        }

        try {
            if (editingContact) {
                // Update existing contact
                emergencyService.updateEmergencyContact(editingContact.name, formData);
            } else {
                // Add new contact
                emergencyService.addEmergencyContact(formData);
            }

            loadContacts();
            setShowAddDialog(false);
            setEditingContact(null);

        } catch (error) {
            console.error('Failed to save contact:', error);
            toast.error('Save Failed', {
                description: 'Unable to save emergency contact. Please try again.'
            });
        }
    };

    const handleDeleteContact = (contactName: string) => {
        // Don't allow deleting emergency service contacts
        const emergencyServices = ['Police', 'Fire Brigade', 'Ambulance', 'Women Helpline', 'Tourist Helpline'];
        if (emergencyServices.includes(contactName)) {
            toast.warning('Cannot Delete', {
                description: 'Emergency service contacts cannot be deleted.'
            });
            return;
        }

        try {
            emergencyService.removeEmergencyContact(contactName);
            loadContacts();
        } catch (error) {
            console.error('Failed to delete contact:', error);
            toast.error('Delete Failed', {
                description: 'Unable to delete contact. Please try again.'
            });
        }
    };

    const getContactIcon = (relationship: string) => {
        switch (relationship) {
            case 'Emergency Service':
                return <Shield className="h-4 w-4 text-red-600" />;
            case 'Medical Emergency':
                return <AlertTriangle className="h-4 w-4 text-orange-600" />;
            case 'Safety Service':
            case 'Tourist Service':
                return <Shield className="h-4 w-4 text-blue-600" />;
            default:
                return <User className="h-4 w-4 text-gray-600" />;
        }
    };

    const getContactBadgeColor = (relationship: string) => {
        switch (relationship) {
            case 'Emergency Service':
                return 'bg-red-100 text-red-800';
            case 'Medical Emergency':
                return 'bg-orange-100 text-orange-800';
            case 'Safety Service':
            case 'Tourist Service':
                return 'bg-blue-100 text-blue-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const emergencyServiceContacts = contacts.filter(contact =>
        ['Emergency Service', 'Medical Emergency', 'Safety Service', 'Tourist Service'].includes(contact.relationship)
    );

    const personalContacts = contacts.filter(contact =>
        !['Emergency Service', 'Medical Emergency', 'Safety Service', 'Tourist Service'].includes(contact.relationship)
    );

    return (
        <div className={className}>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Phone className="h-5 w-5" />
                        Emergency Contacts
                    </CardTitle>
                    <CardDescription>
                        Manage your emergency contacts for SOS alerts. These contacts will be notified during emergencies.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Emergency Services */}
                    <div>
                        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                            <Shield className="h-4 w-4" />
                            Emergency Services
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {emergencyServiceContacts.map((contact, index) => (
                                <Card key={index} className="border-red-200">
                                    <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                {getContactIcon(contact.relationship)}
                                                <div>
                                                    <p className="font-medium text-sm">{contact.name}</p>
                                                    <p className="text-sm text-muted-foreground">{contact.phone}</p>
                                                </div>
                                            </div>
                                            <Badge className={getContactBadgeColor(contact.relationship)}>
                                                Priority {contact.priority}
                                            </Badge>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Personal Contacts */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                <User className="h-4 w-4" />
                                Personal Contacts
                            </h3>
                            <Button onClick={handleOpenAddDialog} size="sm">
                                <Plus className="h-4 w-4 mr-2" />
                                Add Contact
                            </Button>
                        </div>

                        {personalContacts.length === 0 ? (
                            <Card className="border-dashed">
                                <CardContent className="p-8 text-center">
                                    <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground mb-4">
                                        No personal emergency contacts added yet.
                                    </p>
                                    <Button onClick={handleOpenAddDialog} variant="outline">
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add Your First Contact
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {personalContacts.map((contact, index) => (
                                    <Card key={index}>
                                        <CardContent className="p-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    {getContactIcon(contact.relationship)}
                                                    <div>
                                                        <p className="font-medium text-sm">{contact.name}</p>
                                                        <p className="text-sm text-muted-foreground">{contact.phone}</p>
                                                        <p className="text-xs text-muted-foreground capitalize">
                                                            {contact.relationship}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Badge variant="secondary">
                                                        Priority {contact.priority}
                                                    </Badge>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleEditContact(contact)}
                                                    >
                                                        <Edit className="h-3 w-3" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleDeleteContact(contact.name)}
                                                        className="text-red-600 hover:text-red-700"
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Information Card */}
                    <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
                                <div>
                                    <h4 className="font-semibold text-blue-900 mb-1">Emergency Contact Information</h4>
                                    <ul className="text-sm text-blue-800 space-y-1">
                                        <li>• Contacts will be notified via SMS during emergencies</li>
                                        <li>• Higher priority contacts are notified first</li>
                                        <li>• Up to 3 personal contacts will be notified per emergency</li>
                                        <li>• Emergency services are automatically contacted based on emergency type</li>
                                    </ul>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </CardContent>
            </Card>

            {/* Add/Edit Contact Dialog */}
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editingContact ? 'Edit Emergency Contact' : 'Add Emergency Contact'}
                        </DialogTitle>
                        <DialogDescription>
                            Add someone who should be notified during emergencies.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Enter contact's full name"
                            />
                        </div>

                        <div>
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input
                                id="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                placeholder="Enter phone number"
                            />
                        </div>

                        <div>
                            <Label htmlFor="relationship">Relationship</Label>
                            <Select
                                value={formData.relationship}
                                onValueChange={(value) => setFormData({ ...formData, relationship: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select relationship" />
                                </SelectTrigger>
                                <SelectContent>
                                    {relationshipOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSaveContact}>
                            {editingContact ? 'Update Contact' : 'Add Contact'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};