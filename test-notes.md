# SmartDump Browser Test Notes

## Initial browser verification

The Home route renders at the locally exposed Vite address with the SmartDump heading, Home and Reports navigation, primary report CTA, and the Civic Fieldbook visual system. The Report Garbage route opens successfully and displays the image upload controls, camera input, Leaflet/OpenStreetMap map with a marker, draggable/click-to-adjust guidance, detail fields, severity controls, and submit control.

The initial Vite preview required an allowed-host entry for the sandbox proxy. The frontend Vite configuration was adjusted inside `frontend/` only, and the reloaded preview then rendered successfully.

## Form and map validation

Submitting the empty report form displayed local messages for the required photo, location, description, and waste category fields. Manual Leaflet placement was then tested by clicking the map; the displayed coordinates updated to `12.97471°, 77.55095°`, the marker was relocated, and the location validation state cleared.

## Image input handling

The upload field was exercised with a non-image response labelled as a PNG; the client-side MIME check rejected the invalid `text/html` input. A valid PNG was then attached successfully with an `image/png` MIME type and a size of 38,797 bytes, exercising the accepted upload path and preview update mechanism.

## Successful submission preparation

The valid PNG was displayed as the selected report-image preview. A realistic description and the `Plastic` category were entered, and the reporting rail updated to show the evidence, place, and detail checkpoints as complete. The medium severity preview remained selected for this submission.

## Mock submission and receipt

The completed report showed the submitting state and then navigated to the confirmation route. The receipt displayed mock report `SD-0043`, status `Pending`, category `Plastic`, severity preview `Medium`, the manually selected map coordinates, and the submission timestamp. The confirmation layout was visually verified as a two-panel desktop receipt with a clear return-to-home action.

## Report history

The Reports route loaded the newly created mock record together with the supplied sample records. Filtering by `Pending` reduced the visible history to the expected `SD-0043` and `SD-0039` records. The previous inactive card-arrow affordance was identified as outside the requested MVP and removed rather than presenting a non-functional control.
