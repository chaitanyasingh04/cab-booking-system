import React, { useState } from 'react';
import {
  Button,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonIcon from '@mui/icons-material/Person';
import { EmergencyContact } from '../types/types';
import { isValidPhone } from '../utils/safety';

interface Props {
  contacts: EmergencyContact[];
  onChange: (contacts: EmergencyContact[]) => void;
}

const EMPTY: EmergencyContact = { name: '', phone: '', relation: '' };
const MAX_CONTACTS = 5;

const EmergencyContacts: React.FC<Props> = ({ contacts, onChange }) => {
  const [draft, setDraft] = useState<EmergencyContact>(EMPTY);
  const [touchedPhone, setTouchedPhone] = useState(false);

  const phoneInvalid = touchedPhone && draft.phone !== '' && !isValidPhone(draft.phone);
  const canAdd =
    draft.name.trim() !== '' &&
    draft.relation.trim() !== '' &&
    isValidPhone(draft.phone) &&
    contacts.length < MAX_CONTACTS;

  const handleAdd = () => {
    if (!canAdd) return;
    onChange([
      ...contacts,
      { name: draft.name.trim(), phone: draft.phone.trim(), relation: draft.relation.trim() },
    ]);
    setDraft(EMPTY);
    setTouchedPhone(false);
  };

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 600, mx: 'auto', mt: 4 }}>
      <Typography variant="h5" gutterBottom align="center">
        Emergency Contacts
      </Typography>
      <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 2 }}>
        These people are alerted by SMS when you press SOS during a ride. Contacts are saved only
        on this device.
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Name"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Phone"
            type="tel"
            value={draft.phone}
            error={phoneInvalid}
            helperText={phoneInvalid ? 'Enter a valid phone number' : ' '}
            onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            onBlur={() => setTouchedPhone(true)}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Relation"
            value={draft.relation}
            onChange={(e) => setDraft({ ...draft, relation: e.target.value })}
          />
        </Grid>
        <Grid item xs={12}>
          <Button variant="contained" fullWidth onClick={handleAdd} disabled={!canAdd}>
            {contacts.length >= MAX_CONTACTS
              ? `Limit of ${MAX_CONTACTS} contacts reached`
              : 'Add Emergency Contact'}
          </Button>
        </Grid>
      </Grid>

      <List sx={{ mt: 3 }}>
        {contacts.map((contact, index) => (
          <ListItem
            key={`${contact.phone}-${index}`}
            sx={{ border: '1px solid #e0e0e0', borderRadius: 1, mb: 1 }}
          >
            <PersonIcon sx={{ mr: 2, color: 'primary.main' }} />
            <ListItemText
              primary={contact.name}
              secondary={`${contact.relation} • ${contact.phone}`}
            />
            <ListItemSecondaryAction>
              <IconButton
                edge="end"
                aria-label={`Delete ${contact.name}`}
                color="error"
                onClick={() => onChange(contacts.filter((_, i) => i !== index))}
              >
                <DeleteIcon />
              </IconButton>
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>
      {contacts.length === 0 && (
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2 }}>
          No emergency contacts added yet
        </Typography>
      )}
    </Paper>
  );
};

export default EmergencyContacts;
