import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FrappeApiService } from '../../../core/frappe.service';
import { AppDoctypeName } from '../../../config/app.doctype_name';
import { AlertService } from '../../../core/alert.service'; // Assuming AlertService exists

@Component({
    selector: 'app-user-form-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './user-form-modal.component.html'
})
export class UserFormModalComponent implements OnInit {
    @Input() user: any = {};
    @Input() isEditMode = false;

    isLoading = false;

    constructor(
        public activeModal: NgbActiveModal,
        private frappeService: FrappeApiService,
        private alertService: AlertService
    ) { }

    ngOnInit() {
        if (!this.user.user_type) {
            this.user.user_type = 'System User';
        }
        if (this.user.enabled === undefined) {
            this.user.enabled = true; // Default to true for boolean binding, convert to 1/0 later
        } else {
            // Ensure enabled is boolean for the checkbox
            this.user.enabled = !!this.user.enabled;
        }
    }

    save() {
        this.isLoading = true;
        const userData = { ...this.user };

        // Frappe expects 1 or 0 for enabled
        userData.enabled = userData.enabled ? 1 : 0;

        // Set name as email if creating
        if (!this.isEditMode) {
            userData.name = userData.email;
            userData.send_welcome_email = 0; // Prevent default email if setting password manually
        }

        const action = this.isEditMode
            ? this.frappeService.update(AppDoctypeName.User, userData.name, userData)
            : this.frappeService.create(AppDoctypeName.User, userData);

        action.subscribe({
            next: (res) => {
                this.isLoading = false;
                // SweetAlert handled by AlertService ideally, but for now simple check
                this.activeModal.close(res.data);
            },
            error: (err) => {
                this.isLoading = false;
                console.error('Error saving user', err);
                // Error handling is likely done in service but we can show alert if needed
            }
        });
    }
}
