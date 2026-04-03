from django.urls import path
from .views import WorkspaceListCreate, ProjectListCreate, ProjectDetail, ColumnListCreate, TaskListCreate, TaskDetail, CommentListCreate, DashboardView
urlpatterns = [
    path('workspaces/', WorkspaceListCreate.as_view()),
    path('projects/', ProjectListCreate.as_view()),
    path('projects/<int:pk>/', ProjectDetail.as_view()),
    path('projects/<int:project_id>/columns/', ColumnListCreate.as_view()),
    path('columns/<int:column_id>/tasks/', TaskListCreate.as_view()),
    path('tasks/<int:pk>/', TaskDetail.as_view()),
    path('tasks/<int:task_id>/comments/', CommentListCreate.as_view()),
    path('dashboard/', DashboardView.as_view()),
]
