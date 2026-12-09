# Manual Test Cases - QTP-5

## Requirement Summary

Verify that NOW generates the applicable Individual General Tab alerts after changes are saved, using the staff alert configurations established in Classic. Alert Choice is All Individuals, Activate My Alerts is Yes, and staff Evergreen Support has the three applicable alerts enabled.

## Open Questions

- Which fields are included in the Change in Person General Information alert, and are all such edits expected to trigger it?
- How quickly should alerts appear after saving, and where should Evergreen Support review them?
- Should duplicate alerts be suppressed when multiple qualifying fields are changed in a single save?

## Test Cases

### TC_001 - Verify primary-address change generates an alert in NOW

- Category: Positive
- Priority: High

**Preconditions**

- Evergreen Support is logged into NOW.
- Classic My Alerts Options is configured for Evergreen Support.
- Change in Person Primary Address is enabled.
- Alert Choice is All Individuals.
- Activate My Alerts is Yes.
- Joy J Joy (ID: 578) is available.

**Test Data**

- Individual: Joy J Joy (ID: 578)
- Alert: Change in Person Primary Address
- Alert Choice: All Individuals
- Activate My Alerts: Yes

**Test Steps**

1. Open Joy J Joy in NOW Individuals and navigate to the General Tab.
   - Expected: The individual's General Tab opens.
2. Change the Primary Address to valid different values.
   - Expected: The Primary Address fields accept and display the changed values.
3. Save the General Tab changes.
   - Expected: The changes save successfully.
4. Review Evergreen Support's generated alerts.
   - Expected: A Change in Person Primary Address alert is generated for the individual.

**Final Expected Result**

A primary-address change saved in NOW generates the corresponding configured alert.

### TC_002 - Verify general-information change generates an alert in NOW

- Category: Positive
- Priority: High

**Preconditions**

- Evergreen Support is logged into NOW.
- Classic alert settings are saved.
- Change in Person General Information is enabled.
- Alert Choice is All Individuals.
- Activate My Alerts is Yes.
- Joy J Joy (ID: 578) is available.

**Test Data**

- Individual: Joy J Joy (ID: 578)
- Changed field: Date of Birth
- Alert: Change in Person General Information
- Alert Choice: All Individuals
- Activate My Alerts: Yes

**Test Steps**

1. Open Joy J Joy in NOW Individuals and navigate to the General Tab.
   - Expected: The individual's General Tab opens.
2. Change Date of Birth to a valid, different value.
   - Expected: Date of Birth updates in the General Tab.
3. Save the General Tab changes.
   - Expected: The changes save successfully.
4. Review Evergreen Support's generated alerts.
   - Expected: A Change in Person General Information alert is generated for the individual.

**Final Expected Result**

A qualifying general-information change saved in NOW generates the corresponding configured alert.

### TC_003 - Verify Next LOC Due Date change continues to generate an alert

- Category: Regression
- Priority: High

**Preconditions**

- Evergreen Support is logged into NOW.
- Next LOC Due Date alert is enabled in Classic.
- Alert Choice is All Individuals.
- Activate My Alerts is Yes.
- Joy J Joy (ID: 578) is available.

**Test Data**

- Individual: Joy J Joy (ID: 578)
- Alert: Next LOC Due Date
- Alert Choice: All Individuals
- Activate My Alerts: Yes

**Test Steps**

1. Open Joy J Joy in NOW Individuals and navigate to the General Tab.
   - Expected: The individual's General Tab opens.
2. Change Next LOC Due Date to a valid different date.
   - Expected: Next LOC Due Date accepts the new value.
3. Save the General Tab changes.
   - Expected: The changes save successfully.
4. Review Evergreen Support's generated alerts.
   - Expected: The Next LOC Due Date alert is generated for the individual.

**Final Expected Result**

A Next LOC Due Date change saved in NOW continues to generate the corresponding alert.

### TC_004 - Verify all applicable alerts generate in a single save

- Category: Functional
- Priority: High

**Preconditions**

- Evergreen Support has all three alerts enabled in Classic.
- Alert Choice is All Individuals.
- Activate My Alerts is Yes.
- Joy J Joy (ID: 578) is available.

**Test Data**

- Individual: Joy J Joy (ID: 578)
- Changed fields: Primary Address, Date of Birth, Next LOC Due Date
- Enabled alerts: All three listed for QTP-5

**Test Steps**

1. Open Joy J Joy in NOW Individuals and navigate to the General Tab.
   - Expected: The individual's General Tab opens.
2. Change the Primary Address, Date of Birth, and Next LOC Due Date.
   - Expected: All changed values are displayed in the General Tab.
3. Save all changes together.
   - Expected: The save succeeds without validation or application errors.
4. Review the generated alerts.
   - Expected: Three applicable alerts are present: Change in Person Primary Address, Change in Person General Information, and Next LOC Due Date.

**Final Expected Result**

Saving multiple qualifying General Tab changes generates each applicable alert exactly once unless a documented deduplication rule requires otherwise.

### TC_005 - Verify alerts are not generated when Activate My Alerts is No

- Category: Negative
- Priority: High

**Preconditions**

- Evergreen Support is logged into NOW.
- Classic Alert Choices are enabled.
- Activate My Alerts is set to No.
- Joy J Joy (ID: 578) is available.

**Test Data**

- Staff: Evergreen Support
- Activate My Alerts: No
- Changed fields: Primary Address, Date of Birth, Next LOC Due Date

**Test Steps**

1. Open Joy J Joy and change the Primary Address in NOW.
   - Expected: The changed address is available for saving.
2. Save the change.
   - Expected: The General Tab save succeeds.
3. Change Date of Birth and Next LOC Due Date, then save.
   - Expected: The General Tab save succeeds.
4. Review Evergreen Support's alerts.
   - Expected: No newly generated alerts are present for the saved changes.

**Final Expected Result**

With alerts deactivated, NOW does not generate the applicable alert notifications.

### TC_006 - Verify saving without an actual field change does not generate alerts

- Category: Negative
- Priority: Medium

**Preconditions**

- Evergreen Support has all three alerts enabled and activated.
- Joy J Joy (ID: 578) is open in NOW.

**Test Data**

- Changed fields: None
- Alert Choice: All Individuals
- Activate My Alerts: Yes

**Test Steps**

1. Open the General Tab without changing any qualifying field.
   - Expected: The existing values remain unchanged.
2. Save the General Tab.
   - Expected: The save completes normally.
3. Review Evergreen Support's alerts.
   - Expected: No change-specific alert is created because no qualifying value changed.

**Final Expected Result**

A save with no actual qualifying field change does not generate primary-address, general-information, or LOC alerts.

### TC_007 - Verify NOW and Classic alert consistency

- Category: Regression
- Priority: High

**Preconditions**

- The same staff, individual, and alert configuration are available in Classic and NOW.
- Classic and NOW use the same test data.
- Evergreen Support has all three alerts enabled and activated.

**Test Data**

- Staff: Evergreen Support
- Individual: Joy J Joy (ID: 578)
- Alert Choice: All Individuals
- Activate My Alerts: Yes

**Test Steps**

1. In Classic, change and save one of the applicable fields on Joy J Joy.
   - Expected: Classic generates the applicable configured alert.
2. In NOW, make the corresponding change and save it.
   - Expected: NOW generates the same applicable configured alert.
3. Repeat for Primary Address, Date of Birth/general information, and Next LOC Due Date.
   - Expected: NOW alert results match Classic behavior for all applicable fields unless an intentional documented difference exists.

**Final Expected Result**

NOW alert behavior is consistent with Classic for primary-address, general-information, and Next LOC Due Date changes.
