
import React from 'react';
import {
  FormControl, FormLabel, Select, MenuItem, FormHelperText, Stack
} from '@mui/material';
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

const GenderAndBirth = ({
  gender,
  setGender,
  birthDate,
  setBirthDate,
  genderError,
  genderHelperText,
  birthDateError,
  birthDateHelperText,
  onGenderChange,
  onBirthDateChange
}) => {
  const { t } = useTranslation();
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Stack direction="row" spacing={2} sx={{ mt: 1, mb: 1 }}>
        <FormControl fullWidth error={genderError}>
          <FormLabel sx={{ mb: "10px" }}>{t("common.gender")}</FormLabel>
          <Select
            value={gender}
            onChange={onGenderChange}
            displayEmpty
            size="small"
            name="gender"
          >
            <MenuItem value="" disabled>
              {t("common.selectGender")}
            </MenuItem>
            <MenuItem value="male">{t("common.male")}</MenuItem>
            <MenuItem value="female">{t("common.female")}</MenuItem>
          </Select>
          {genderError && <FormHelperText>{genderHelperText}</FormHelperText>}
        </FormControl>

        <FormControl fullWidth error={birthDateError}>
          <FormLabel sx={{ mb: "10px" }}>{t("common.dateOfBirth")}</FormLabel>
          <DatePicker
           maxDate={dayjs().subtract(15, 'year')}
            format="DD/MM/YYYY"
            value={birthDate ? dayjs(birthDate) : null}
            onChange={onBirthDateChange}
            slotProps={{
              textField: {
                size: "small",
                error: birthDateError,
                helperText: birthDateHelperText,
                placeholder: "DD/MM/YYYY",
              },
            }}
          />
        </FormControl>
      </Stack>
    </LocalizationProvider>
  );
};

export default GenderAndBirth;