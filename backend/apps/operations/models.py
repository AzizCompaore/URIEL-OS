from django.db import models
from django.conf import settings

class ConstructionMilestone(models.Model):
    STATUS_CHOICES = [
        ('COMPLETED', 'Achevé & Validé'),
        ('IN_PROGRESS', 'En cours d\'exécution'),
        ('UPCOMING', 'À venir'),
        ('DELAYED', 'En retard'),
    ]

    title = models.CharField(max_length=255)
    description = models.TextField()
    program = models.ForeignKey('programs.Program', on_delete=models.CASCADE, null=True, blank=True, related_name='milestones')
    program_name = models.CharField(max_length=255, blank=True)
    step_number = models.PositiveSmallIntegerField(default=0)
    category = models.CharField(max_length=50, blank=True)
    progress_percentage = models.IntegerField(default=0)
    target_date = models.DateField()
    actual_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='UPCOMING')
    bureau_veritas_validated = models.BooleanField(default=False)
    site_manager_name = models.CharField(max_length=150, blank=True)
    technical_inspector = models.CharField(max_length=150, blank=True)
    photos = models.JSONField(default=list, blank=True)
    comments = models.TextField(blank=True)
    photo_url = models.URLField(blank=True, default='')

    class Meta:
        ordering = ['target_date']

    def __str__(self):
        return f"{self.title} ({self.progress_percentage}%) - {self.get_status_display()}"


class MilestoneEvidence(models.Model):
    milestone = models.ForeignKey(
        ConstructionMilestone,
        on_delete=models.CASCADE,
        related_name='evidence_photos',
    )
    file = models.FileField(upload_to='operations/milestone-evidence/%Y/%m/')
    caption = models.CharField(max_length=255, blank=True)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='milestone_evidence_uploads',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"Evidence for {self.milestone.title}"
